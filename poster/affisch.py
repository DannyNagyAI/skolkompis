"""Generate the printable A4 poster with the original high-resolution render."""
import sys,math,os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase.ttfonts import TTFont as RFont
from reportlab.pdfbase import pdfmetrics
from reportlab.graphics.barcode.qr import QrCodeWidget

for weight in [800,1000]:
 f=TTFont('school/nunito.woff2')
 f=instantiateVariableFont(f,{'wght':weight});f.flavor=None
 fname='/tmp/pip'+str(weight)+'.ttf'
 f.save(fname);pdfmetrics.registerFont(RFont('N'+str(weight),fname))
W,H=A4;cx=W/2
name='Pip-efter-skolan.pdf' if sys.argv[-1]=='2100' else '/tmp/prov.pdf'
url='https://skolkompis-nine.vercel.app/'
c=canvas.Canvas(name,pagesize=A4,pageCompression=1)
c.setTitle('Spela med Pip! · skolkompis.org');c.setAuthor('Danne · dannenagy.com')
c.setSubject('Pip på Solskolan · En affisch att ta med hem.')
navy='#11294B';white='#FFFFFA';pink='#FF5371';blue='#48D7F2';green='#00B699'
def fill(col):c.setFillColor(HexColor(col))
def stroke(col,w=1):c.setStrokeColor(HexColor(col));c.setLineWidth(w);c.setLineJoin(1);c.setLineCap(1)
def title(x,y,txt,size,col=navy,weight=1000,center=True,outline=0):
 c.saveState();font='N'+str(weight);fill(col)
 wid=pdfmetrics.stringWidth(txt,font,size)
 t=c.beginText(x-(wid/2 if center else 0),y);t.setFont(font,size)
 if outline:stroke(navy,outline);t.setTextRenderMode(2)
 t.textOut(txt);c.drawText(t);c.restoreState()
def heart(x,y,size,a):
 c.saveState();c.translate(x,y);c.rotate(a);c.scale(size/24,size/24)
 pa=c.beginPath();pa.moveTo(0,-10);pa.curveTo(-28,7,-9,20,0,9);pa.curveTo(10,20,27,6,0,-10);pa.close()
 fill(pink);stroke(white,3);c.drawPath(pa,fill=1,stroke=1);c.restoreState()
def sparkle(x,y,r,col,a):
 c.saveState();c.translate(x,y);c.rotate(a);fill(col)
 pa=c.beginPath();pa.moveTo(0,r)
 for i in range(4):
  angle=i*math.pi*.5
  def pt(x,y):return (x*math.cos(angle)-y*math.sin(angle),x*math.sin(angle)+y*math.cos(angle))
  pa.curveTo(*pt(-r*.21,r*.26),*pt(-r*.29,r*.21),*pt(-r,0))
 pa.close();c.drawPath(pa,fill=1,stroke=0);c.restoreState()
def star(x,y,r,col,a):
 c.saveState();c.translate(x,y);c.rotate(a)
 p=c.beginPath()
 for i in range(10):
  k=r*(1 if i%2==0 else .52);b=i*math.pi/5
  (p.lineTo if i else p.moveTo)(k*math.sin(b),k*math.cos(b))
 p.close();fill(col);stroke(white,6);c.drawPath(p,fill=1,stroke=1);stroke(col,2.4);c.drawPath(p,fill=0,stroke=1);c.restoreState()
def slash(x,y,x1,y1,w,col):stroke(col,w);c.line(x,y,x1,y1)
fill('#FFD331');c.rect(0,0,W,H,fill=1,stroke=0)
for i in range(21):
 a=i*math.pi*2/21+.11
 p=c.beginPath();p.moveTo(cx,397)
 for b in [a,a+.137]:p.lineTo(cx+680*math.cos(b),397+680*math.sin(b))
 p.close();fill('#FFDD4D');c.drawPath(p,fill=1,stroke=0)
c.radialGradient(cx,401,310,[HexColor('#FFFFCE'),HexColor('#FFF4A2'),HexColor('#FFE76D')],positions=[0,.63,1],extend=False)
for x,y,r in [(36,572,8),(74,746,5),(476,794,6),(556,382,7),(97,312,6),(46,219,8),(485,281,6),(132,572,6),(43,400,4),(516,613,6)]:
 fill(white);c.circle(x,y,r,stroke=0,fill=1)
for x,y,r,col,a in [(177,792,11,white,9),(421,792,11,white,9),(141,598,26,white,12),(37,430,23,white,-9),(138,244,20,white,-4),(525,318,27,white,17),(477,242,14,navy,0),(556,573,19,navy,3),(80,346,10,navy,8),(124,686,9,white,10)]:sparkle(x,y,r,col,a)
star(87,261,27,blue,16);star(499,550,30,green,-11)
heart(60,633,39,13);heart(542,479,41,-14)
slash(94,525,73,553,9,navy);slash(117,534,110,569,9,navy);slash(70,504,39,517,9,navy)
title(cx,785,'skolkompis.org',24)
c.saveState();c.translate(cx,692);c.rotate(3.1)
words='Spela med Pip!'
size=507/pdfmetrics.stringWidth(words,'N1000',1)
title(0,-7,words,size,navy,outline=10)
title(0,0,words,size,white,outline=10)
title(0,0,words,size,white)
c.restoreState()
title(cx,639,'Vill du leka efter skolan?',25)
fill('#F8B620');c.ellipse(158,198,447,222,fill=1,stroke=0)
c.drawImage('poster/pip-'+sys.argv[-1]+'.png',cx-226,186,452,452,mask='auto')
fill(navy);c.roundRect(32,44,W-64,139,27,fill=1,stroke=0)
fill(white);c.roundRect(32,50,W-64,139,27,fill=1,stroke=0)
title(59,146,'Skanna och spela!',28,center=False)
title(59,119,'Gunga med Maja, hjälp Malin och',17,weight=800,center=False)
title(59,97,'öva på att vara en bra kompis.',17,weight=800,center=False)
title(59,69,'skolkompis-nine.vercel.app',19,'#086258',center=False)
q=QrCodeWidget(url,barLevel='Q',barBorder=4)
q.x=419;q.y=56;q.barWidth=q.barHeight=126;q.barFillColor=HexColor(navy)
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF
d=Drawing(W,H);d.add(q);renderPDF.draw(d,c,0,0)
c.linkURL(url,(32,45,W-32,189),relative=0,thickness=0)
title(cx,20,'Ett projekt av Danne  ·  dannenagy.com',11,weight=800)
c.linkURL('https://dannenagy.com/',(180,12,W-180,35),relative=0,thickness=0)
c.showPage();c.save()
