"""Generate clips locally. Piper is a build tool, never part of the client.
Use Python with piper-tts 1.9.1, ffmpeg and the KB NST medium Swedish model.
"""
from pathlib import Path
import sys, subprocess, re, json, hashlib, os, time
from piper_tts import PiperVoice,PiperConfig,SynthesisConfig
import onnxruntime as rt
import numpy as np
rt.disable_telemetry_events()
root=Path(__file__).parent
options=rt.SessionOptions()
options.intra_op_num_threads=2
options.inter_op_num_threads=1
model=sys.argv[1]
voice=PiperVoice(session=rt.InferenceSession(model,sess_options=options,providers=['CPUExecutionProvider']),config=PiperConfig.from_dict(json.load(open(model+'.json'))))
cfg=SynthesisConfig(length_scale=1.006,noise_scale=.54,noise_w_scale=.46,normalize_audio=False)
original=voice.phonemize
def phonemes(text):
    return [list(''.join(row).replace('ɕˈiːm','kˈɪm').replace('ɕˌiːm','kˌɪm').replace('nˈuːuːr','nˈuːr').replace('nˌuːuːr','nˌuːr')) for row in original(text)]
voice.phonemize=phonemes
def script(s):
    s=s.replace('WASD','dubbelve, a, ess och de').replace('XP','ex pe').replace('Esc','escape')
    s=s.replace('18','arton').replace('sms','ess em ess').replace('Sms:a','Skicka ess em ess till')
    s=s.replace('3 min ','tre minuter. ').replace('4 min ','fyra minuter. ').replace('10 minuter','tio minuter')
    s=re.sub(r'^\d\. ','',s)
    s=s.replace(' · ','. ').replace('på !','på utropstecknet').replace(' …',',').replace('dem som retas','dom som retas')
    s=re.sub(' (säger|frågar|svarade|med|jag|sa|Säg) ”',r' \1, ',s)
    s=s.replace('”','').replace('Noor','Nor').strip().strip(',')
    return s if s.endswith(('!', '?', '.')) else s+'.'
def render(text):
    chunks=re.split('(116 111|112)',text)
    if len(chunks)>1:
        intro,number,ending=chunks
        pieces=[render(intro.strip())]
        for group in number.split():
            words=[{'1':'ett','2':'två','6':'sex'}[digit] for digit in group]
            pieces.append(render(', '.join(words)))
            pieces.append(bytes(7500))
        if ending.strip(' .'):
            pieces.append(render(ending.strip().capitalize()))
        return b''.join(pieces)
    parts=[]
    for chunk in voice.synthesize(script(text),cfg):
        x=chunk.audio_float_array
        hits=np.flatnonzero(abs(x)>.003)
        if len(hits)==0:raise ValueError(text)
        x=x[max(0,hits[0]-1200):hits[-1]+2600].copy()
        ramp=np.linspace(0,1,min(250,len(x)//2))
        x[:len(ramp)]*=ramp
        x[-len(ramp):]*=ramp[::-1]
        rms=np.sqrt(np.mean(x*x))
        x*=min(.94/np.max(abs(x)),.105/rms)
        if parts:parts.append(np.zeros(3450))
        parts.append(x)
    data=np.concatenate([np.zeros(520),*parts,np.zeros(4900)])
    return np.int16(np.clip(data,-.98,.98)*32767).tobytes()
(root/'mp3').mkdir(exist_ok=True)
manifest={}
lines=(root/'manus.txt').read_text().splitlines()
for idx,text in enumerate(lines):
    fn=hashlib.sha256(text.encode()).hexdigest()[:14]+'.mp3'
    path=root/'mp3'/fn
    if not path.exists() or '--refresh-numbers' in sys.argv and re.search('116 111|112',text):
        raw=render(text)
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','s16le','-ar','22050','-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','56k','-reservoir','0','-id3v2_version','0','-write_xing','0',str(path)],input=raw,check=True)
    print(idx+1,len(lines),round(path.stat().st_size/7000,2),text,flush=True)
    manifest[text]=fn
(root/'clips.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
