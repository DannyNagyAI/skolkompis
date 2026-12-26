# Pip på Solskolan · skolkompis.org

Tillsammans med Pip får barn öva på att lyssna på en kompis, bjuda in någon i leken och be en vuxen om hjälp. Ett spelbart arbetsprov av [Danne](https://dannenagy.com/).

![Solskolans skolgård med löparbana, gungor och fotbollsplan](Skolgarden-oversikt.jpg)

[Lyssna på ett röstprov](Pip-rostprov.mp3) · [Lärarkort](school/lararkort.pdf) · [Affisch](school/affisch.pdf)

## Kom igång

Installera Node.js med npm och Python 3. Kör följande i projektmappen.

```sh
npm ci
npm run build
npm start
```

Öppna [spelet på din dator](http://localhost:3000/).

## Spela i webbläsaren

Efter bygget kan du också öppna `Skolkompis.html` direkt i webbläsaren. Den fristående HTML-filen innehåller modeller, typsnitt, ljud, bilder och dialoger. Webbversionen fördelar innehållet på flera filer och hämtar uppläsningen i bakgrunden. Kopiera alltid hela dist vid publicering.

Med WebGL 2 används normalt 3D. På enheter utan stöd och med vissa långsamma grafikdrivrutiner startar lätt läge automatiskt. Gå till `/?mode=lite` för en fast vy ovanifrån eller `/?mode=3d` för att begära 3D. Den fasta vyn har samma uppdrag men enklare rörelser och kameran går inte att vrida. Länkarna till hjälp och projektet kräver uppkoppling. PDF-filerna ingår i webbversionen under För klassen.

- **Spela med Pip** startar direkt vid bänken. Tryck på Malin, namnskylten eller den gula knappen **Gå till Malin**. Pip går dit och samtalet börjar. Samma sätt att spela fungerar även i de andra uppdragen.
- **Pips uppdrag** visar fyra äventyr och Pips knep. Avklarade berättelser får en bock och nästa ospelade uppdrag markeras i gult tills fliken laddas om.
- **Malin är ledsen** låter barnet träna på att lyssna, hämta en rastvärd och ge Malin utrymme. Kim tar över och följer upp.
- **Rasten med Pip** har samma fem sekunder från två håll. Spela sedan som Maja och be Kim om hjälp med ord eller en mening på skärmen.
- **Bråk i bildsalen** handlar om att fråga innan man ändrar en gemensam bild. Lyssna på båda, lös det tillsammans eller be läraren om hjälp.
- **Lek på skolgården** har fri lek och tre deluppdrag med en kompismantel som belöning vid 100 XP. Poängen visar hur långt man spelat.
- **Pips knep** innehåller tre korta övningar där Pip ibland själv gör fel. Varje övning ger ett förslag på något att göra på skolan.

### Så spelar du

- **Tryck för att gå.** Den gula knappen visar vad du kan göra nu. Tryck på den eller på målet i bilden. Pip eller Maja går dit och börjar prata, gunga eller titta på bilden. När målet är utanför bilden visar namnskylten med utropstecknet vägen. Porträttet uppe till vänster visar vem du spelar och vilket steg du är på. Tryck där för att se uppdraget.
- **Prata med en kompis.** Den gula pratbubblan visar vad kompisen säger. Under den ser du vem du spelar. Tryck på högtalaren bredvid ett svar för att höra det först. Tryck på själva svaret när du har valt. Om orden fastnar hos Kim räcker det att be Kim följa med.
- **Styr själv.** Spring med WASD, piltangenterna eller styrspaken. Du kan ta över även när figuren är på väg. Dra i bilden för att se dig om i 3D. Tryck på E för att prata eller gunga i närheten, annars för att gå till målet. Hoppa med mellanslag eller hoppknappen. Spring in i bollen för att sparka den.
- **Gunga med Maja.** Vänta på Maja och gunga tills mätaren fyllts. Du kan då trycka på **Bjud in Leo** direkt. Hoppa av med E, hoppknappen eller **Hoppa av**. Om du kliver av tidigt kan du fortsätta gunga utan att börja om.
- **Pausa.** P eller Esc pausar under spel. Krysset eller Esc stänger en dialog. Öppna samma uppdragssamtal igen för att fortsätta där du slutade. För att hoppa över promenaden till Malin eller Kim, tryck på porträttet och välj **Gå direkt till samtalet**.

### Utforska den utbyggda gården

Välj **Pips uppdrag** och **Lek på skolgården**. Tryck på stegknappen uppe till vänster och välj **Gå till löparbanan**. Spring runt banan och följ färgprickarna mot sandlådan för att spela toner. Tryck på utropstecknet för att hitta tillbaka till ditt uppdrag. Gårdens spelbara yttermått är cirka 63 × 40 längdenheter. Skolan och uppdragens startplatser ligger kvar nära Pip.

### Lyssna

Svenskt tal är på från början. Använd **Tal på** eller **Tal av** i spelvyn. Under ett samtal kan du pausa eller lyssna igen med knappen längst upp vid namnet. Reglagen bredvid öppnar inställningar för tal, hastighet och ljudeffekter. Spelet markerar det som läses. **Jag behöver hjälp** väntar alltid på att barnet själv startar uppläsningen.

## Stöd och integritet

Inga konton, fritextfält, mikrofoner eller analyser finns i spelet. Spelval och framsteg ligger enbart i minnet. Spelet innehåller svenskt syntetiskt tal. Ingen installerad röst behövs. I den fristående HTML-filen fungerar uppläsningen även offline. Testa uppläsning, telefon- och sms-länkar på en separat mobil innan lansering. En inbäddad förhandsvisning kan blockera externa länkar.

Jag behöver hjälp visar stöd på skärmen, även mitt i en dialog. Inga meddelanden skickas av spelet. En vuxen har ansvaret för barnens trygghet. Krysset i hjälpen eller Esc stänger hjälpen. Spelaren återvänder då till samma vy eller samtal. Webbhotellets loggning och eventuella tjänster på den omgivande sidan behöver granskas separat.

Utgångspunkter som ska kontrolleras igen före lansering
- https://skolkompis.org/amne/ensam
- https://skolkompis.org/vem-kan-jag-prata-med
- https://skolkompis.org/integritet
- https://www.bris.se/for-barn-och-unga/prata-med-oss/

## Bygg och använd

Kör `npm ci`, `npm run build` och `node pack.cjs`. Node och npm behövs för att bygga. Python 3 krävs för det lokala kommandot npm start. Startkommandot serverar dist. Filerna i school kopieras till dist/for-skolor under bygget. Ikonerna och delningsbilden ligger i bilder. Skolkompis.html är samma spel som dist/index.html. Vercel-anvisningarna finns i vercel/LAS-MIG.md.

Modeller och miljö finns i people.js, yard.js, room.js och art.js. Styrning och dialoger finns i game.js, story.js, pip.js, malin.js och safety.js. Three.js, Nunito och Fredoka har licenstexter sist i spelfilen.

Affischen använder en egen högupplöst Blender-version av Pip. Återskapa vid behov med Blender 4.3 `blender -b -noaudio -P poster/render.py -- 2100` följt av `python3 poster/affisch.py 2100`. Det kräver fontTools, Brotli och ReportLab. Kopiera sedan PDF-filen till school/affisch.pdf och uppdatera miniatyren med `pdftoppm -singlefile -scale-to 1200 -jpeg Pip-efter-skolan.pdf school/affisch`. Lärarkortet skrivs ut från school/index.html som A4 med bakgrundsfärger. Kontrollera QR-adresserna innan materialet delas ut.

### Ljud och tester

Alla ljudklipp som behövs för bygget finns med i voice/mp3. Röstmodellen är [sv_SE-nst-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/sv/sv_SE/nst/medium) för Piper, baserad på svenska NST-data från Kungliga biblioteket. Modellkortet anger CC0 för träningsdata. Inga modellfiler behövs i webbläsaren.

Nya repliker läggs till på egna rader i voice/manus.txt. För att generera nya klipp krävs Python, piper-tts 1.9.1, ffmpeg samt modellens .onnx och .onnx.json i samma mapp. Kör `python voice/generate.py /sökväg/sv_SE-nst-medium.onnx` och bygg sedan om spelfilen. Befintliga klipp återanvänds. Provlyssna på namn och nummer efter ändringar.

Med webbservern igång testar `node tests/first-mission.cjs` hela Malins uppdrag i båda grafiklägena. Med webbservern igång testar `node tests/guided.cjs` pekytorna på fem skärmstorlekar, avbrutna samtal, gungorna, bildsalen och Majas uppdrag i lätt läge. Med Playwright och Chromium installerade kan du efter bygget köra `node tests/yard.cjs` och `node tests/narration.cjs`. Ange vid behov sökvägen via CHROMIUM. Ljudtestet använder spelfilen lokalt om PIP_URL saknas. Skolgårdstestet simulerar förflyttning från åtta startpunkter mot fyra olika mål och testar de tre utökade gränserna.

Vid ändringar av 3D-miljön kan du bygga om bilder och hinder för lätt läge med `node tests/render.cjs` efter första bygget. Kör sedan `npm run build` och `node pack.cjs` igen. Med webbservern igång testar `NOGPU=1 node tests/launch.cjs` starten utan WebGL med pekskärmsstyrning i Chromium.
