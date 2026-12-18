#!/usr/bin/env python3
"""THE BELL GARDEN screenshots: one dominant hero scene per shot, four
genuinely different layout geometries (diagonal canal garden / circular
fountain court / glasshouse rows / stepped rooftop terraces). Bright dawn,
in-world wooden signs, no diagram panels."""
import math, os, random
from PIL import Image, ImageDraw, ImageFont
B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def F(s, b=True): return ImageFont.truetype(B if b else R, s)
INK=(23,63,53); CREAM=(255,243,207); PAPER=(255,247,221); RED=(176,42,32)
GREEN=(13,138,95); DGREEN=(30,125,70); PURPLE=(123,45,139); GOLD=(255,210,63)
SKY=(255,217,138); GRASS=(126,200,80); MOSS=(47,158,95); GRAVEL=(232,217,174)
OUT=os.path.join(os.path.dirname(__file__),"..","screenshots")

def base(place, dawn, night, carried):
    im=Image.new("RGB",(1024,640),GRASS); d=ImageDraw.Draw(im,"RGBA"); rnd=random.Random(place)
    for y in range(132): d.line([(0,y),(1024,y)],fill=(255,205+int(y*0.25),110+int(y*0.6)))
    d.ellipse([52,14,140,102],fill=(255,223,107),outline=(240,180,40),width=4)  # sun
    for i in range(420):
        x,y=rnd.uniform(0,1024),rnd.uniform(140,585)
        c=rnd.choice([(255,93,143),(255,176,32),(255,255,255),(179,136,255)]) if i%6==0 else (105,184,62)
        d.ellipse([x-3,y-3,x+3,y+3],fill=c)
    d.rectangle([0,0,1024,46],fill=INK)
    d.text((512,23),"GRAVEL SHOUTS · MOSS WHISPERS — bank $240 or carry $480, lose ALL",
           font=F(23),fill=CREAM,anchor="mm")
    d.text((14,66),f"{place} · dawn {dawn}/12",font=F(19),fill=INK,anchor="lm")
    d.text((1010,66),f"night {night}s · carrying ${carried}",font=F(19),fill=INK,anchor="rm")
    return im,d,rnd

def footer(d,counts=False):
    if counts:
        d.rectangle([0,540,1024,574],fill=PAPER)
        d.text((512,557),"216 LEVELS · 864 WARDENS · 648 MEDALS · 24 cover kinds · bot 216/216 unheard on moss",
               font=F(20),fill=INK,anchor="mm")
    d.rectangle([0,574,1024,640],fill=INK)
    signs=[("1 PEBBLE -$30","warden chases splash"),("2 FREEZE on moss","wary cools 16/s"),
           ("3 DASH gravel","blind EV -$312"),("4 CARRY $480","caught = lose ALL")]
    for i,(a,b) in enumerate(signs):
        x=16+i*256
        d.text((x,594),a,font=F(21),fill=(255,255,255),anchor="lm")
        d.text((x,620),b,font=F(15,False),fill=(191,227,218),anchor="lm")

def sign(d,x,y,text,size=17,fill=PAPER,fg=INK):
    f=F(size); w=d.textlength(text,font=f)+20
    d.rectangle([x-3,y,x+3,y+34],fill=(138,90,43))
    d.rounded_rectangle([x-w/2,y-30,x+w/2,y+2],8,fill=fill,outline=INK,width=3)
    d.text((x,y-14),text,font=f,fill=fg,anchor="mm")

def actor(d,x,y,coat,hat,label,scale=1.0):
    s=scale
    d.ellipse([x-26*s,y+26*s,x+26*s,y+40*s],fill=(0,0,0,60))
    d.polygon([(x-19*s,y+32*s),(x+19*s,y+32*s),(x+13*s,y-24*s),(x-13*s,y-24*s)],fill=coat,outline=INK)
    d.ellipse([x-14*s,y-50*s,x+14*s,y-22*s],fill=(255,217,179),outline=INK,width=3)
    d.rectangle([x-19*s,y-56*s,x+19*s,y-46*s],fill=hat,outline=INK,width=2)
    sign(d,x,y-58*s,label,16)

def cone(d,x,y,ang,length=250,spread=0.52):
    pts=[(x,y)]+[(x+math.cos(ang-spread+2*spread*i/24)*length,
                  y+math.sin(ang-spread+2*spread*i/24)*length) for i in range(25)]
    d.polygon(pts,fill=(255,190,40,95),outline=(240,160,30,160))

def hedge(d,x,y,w,h,rnd,label=None):
    d.rounded_rectangle([x,y,x+w,y+h],16,fill=DGREEN,outline=INK,width=3)
    for i in range(int(w*h/900)):
        cx,cy=rnd.uniform(x+8,x+w-8),rnd.uniform(y+8,y+h-8)
        d.ellipse([cx-8,cy-8,cx+8,cy+8],fill=(47,174,95))
    for i in range(max(2,int(w/46))):  # gold bells on the hedge
        bx=x+18+i*(w-36)/max(1,int(w/46)-1)
        d.ellipse([bx-6,y+2,bx+6,y+14],fill=GOLD,outline=INK,width=2)
    if label: sign(d,x+w/2,y-6,label,15)

def orchid(d,x,y,label):
    d.line([(x,y+34),(x,y)],fill=DGREEN,width=5)
    for i in range(6):
        a=i*math.pi/3; cx,cy=x+math.cos(a)*17,y+math.sin(a)*13
        d.ellipse([cx-13,cy-8,cx+13,cy+8],fill=(255,93,143),outline=INK,width=2)
    d.ellipse([x-8,y-8,x+8,y+8],fill=GOLD,outline=INK,width=2)
    sign(d,x,y-34,label,16,fill=(255,230,240))

def gravel_band(d,pts,width=54):
    d.line(pts,fill=GRAVEL,width=width,joint="curve")
    rnd=random.Random(pts[0][0])
    for i in range(90):
        t=rnd.random(); seg=min(len(pts)-2,int(t*(len(pts)-1))); u=t*(len(pts)-1)-seg
        x=pts[seg][0]+(pts[seg+1][0]-pts[seg][0])*u+rnd.uniform(-width/2+6,width/2-6)
        y=pts[seg][1]+(pts[seg+1][1]-pts[seg][1])*u+rnd.uniform(-width/2+6,width/2-6)
        d.ellipse([x-3,y-3,x+3,y+3],fill=(201,180,126))

def moss_patch(d,x,y,w,h,label=None):
    d.rounded_rectangle([x,y,x+w,y+h],20,fill=MOSS,outline=(20,110,70),width=3)
    if label: sign(d,x+w/2,y+h/2+8,label,15,fill=(220,255,235))

def rings(d,x,y,r,color):
    for rr,w in [(r,5),(int(r*0.66),3),(int(r*0.36),2)]:
        d.ellipse([x-rr,y-rr*0.62,x+rr,y+rr*0.62],outline=color,width=w)

def glasshouse(d,x,y,w,h):
    d.polygon([(x,y+h),(x+w*0.18,y),(x+w*0.82,y),(x+w,y+h)],fill=(150,215,228,200),outline=(46,111,121),width=4)
    for i in range(1,6):
        d.line([(x+w*i/6,y+h),(x+w*0.18+w*0.64*i/6,y)],fill=(46,111,121),width=3)
    d.line([(x,y+h*0.55),(x+w,y+h*0.55)],fill=(46,111,121),width=3)

def save(im,name):
    im.save(os.path.join(OUT,name),quality=88)
    print(name,os.path.getsize(os.path.join(OUT,name)))

# ---- SHOT 1 HERO: diagonal canal garden, fountain, glasshouse orchid ----
im,d,rnd=base("THE BELL GARDEN",7,96,240)
glasshouse(d,668,86,330,150)
# canal diagonal bottom-left -> mid-right, bridge crossing
d.line([(-20,560),(420,430),(760,470),(1044,400)],fill=(110,205,230),width=64,joint="curve")
d.line([(-20,560),(420,430),(760,470),(1044,400)],fill=(255,255,255),width=3)
for i in range(7): d.rectangle([452+i*17,398,466+i*17,470],fill=(170,115,60),outline=INK)  # bridge planks
gravel_band(d,[(120,300),(430,330),(700,290),(930,250)],58)
moss_patch(d,250,380,300,86)
sign(d,252,452,"MOSS = SILENT",15,fill=(220,255,235))
# fountain circle left
d.ellipse([70,150,300,300],fill=(150,215,228),outline=(46,111,121),width=5)
d.ellipse([120,185,250,268],fill=(190,235,248),outline=(46,111,121),width=3)
for a in range(0,360,30):
    d.line([(185,226),(185+math.cos(math.radians(a))*52,226+math.sin(math.radians(a))*34)],fill=(255,255,255),width=3)
hedge(d,560,360,230,64,rnd)
sign(d,675,442,"BELL HEDGE · brush = -$45 + ring",15)
hedge(d,96,470,190,58,rnd)
orchid(d,832,196,"MOON ORCHID $240")
# exit gate bottom-left
d.rectangle([36,452,50,540],fill=(138,90,43),outline=INK); d.rectangle([112,452,126,540],fill=(138,90,43),outline=INK)
sign(d,81,440,"EXIT · BANK $240",16)
for (tx,ty,ts) in [(330,180,1.0),(600,190,0.8),(150,360,0.7),(950,470,0.9)]:
    d.rectangle([tx-6,ty,tx+6,ty+52*ts],fill=(138,90,43))
    for (ox,oy,or_) in [(0,-34,44),(-34,-12,32),(34,-12,32)]:
        d.ellipse([tx+ox*ts-or_*ts,ty+oy*ts-or_*ts,tx+ox*ts+or_*ts,ty+oy*ts+or_*ts],fill=(34,139,74),outline=INK,width=2)
    for i in range(7):
        fx,fy=tx+rnd.uniform(-40,40)*ts,ty+rnd.uniform(-60,0)*ts
        d.ellipse([fx-4,fy-4,fx+4,fy+4],fill=(255,93,143))
# MIRA patrols the gravel, cone sweeping it; YOU frozen on moss beside it
d.line([(430,330),(700,290),(930,250)],fill=(255,255,255),width=3)  # patrol dashes base
for t in [i/18 for i in range(19)]:
    x=430+500*t; y=330-80*t; d.ellipse([x-4,y-4,x+4,y+4],fill=(255,255,255))
cone(d,690,268,math.pi*0.92,270)
actor(d,690,268,PURPLE,GOLD,"MIRA 76% wary — heard gravel")
rings(d,400,424,58,(20,140,90))
actor(d,400,424,GREEN,(13,92,70),"YOU · frozen on moss")
sign(d,400,500,"she heard the gravel, not you",16)
# belief ghost where she last heard steps
d.ellipse([560,296,604,340],outline=(255,77,109),width=4)
sign(d,582,282,"ghost: she searches the wrong spot",14,fill=(255,230,235))
# footprint trail on gravel with its price
for i in range(9):
    fx,fy=470+i*26,322-i*4
    d.ellipse([fx-7,fy-4,fx+7,fy+4],fill=(120,90,40))
sign(d,575,352,"your prints betray you: -$40",14,fill=(255,230,220))
# second warden foreground, cone sweeping canal bridge
cone(d,858,478,math.pi*1.02,230)
actor(d,858,478,(160,60,40),GOLD,"TOMAS 18% · bridge patrol")
# near-miss recovery banner, in-world ribbon under the sky
d.rounded_rectangle([262,86,762,124],12,fill=(255,247,221),outline=RED,width=3)
d.text((512,105),"NEAR MISS — wary 76% -> 41% cooling on moss",
       font=F(20),fill=RED,anchor="mm")
footer(d); save(im,"1-the-bell-garden.jpg")

# ---- SHOT 2: circular fountain court, ring hedges ----
im,d,rnd=base("FOUNTAIN COURT",4,121,0)
for r,wd in [(238,46),(168,40),(102,34)]:
    d.ellipse([512-r,330-r*0.72,512+r,330+r*0.72],outline=DGREEN,width=wd)
    for i in range(26):
        a=i/26*2*math.pi; x,y=512+math.cos(a)*r,330+math.sin(a)*r*0.72
        d.ellipse([x-7,y-7,x+7,y+7],fill=(47,174,95))
        if i%4==0: d.ellipse([x-5,y-16,x+5,y-6],fill=GOLD,outline=INK,width=1)
# gaps in rings (paint grass over)
for (x,y) in [(512,158),(344,330),(680,330),(512,502)]:
    d.ellipse([x-34,y-26,x+34,y+26],fill=GRASS)
d.ellipse([442,272,582,388],fill=(150,215,228),outline=(46,111,121),width=5)
d.ellipse([482,300,542,360],fill=(190,235,248),outline=(46,111,121),width=3)
orchid(d,512,318,"ORCHID $240")
gravel_band(d,[(60,520),(300,470),(512,502),(760,470),(970,520)],50)
moss_patch(d,120,180,220,70,"MOSS RING = SILENT")
sign(d,512,128,"three bell rings, four gaps — learn TOMAS's loop",17)
cone(d,742,300,math.pi*1.08,240)
actor(d,742,300,PURPLE,GOLD,"TOMAS 34%")
cone(d,268,392,math.pi*0.05,210)
actor(d,268,392,(160,60,40),GOLD,"BRUNO 12%")
rings(d,512,486,52,(20,140,90))
actor(d,512,486,GREEN,(13,92,70),"YOU · in the south gap")
sign(d,512,540,"cross at the gap while both cones face away",15)
footer(d); save(im,"2-fountain-court.jpg")

# ---- SHOT 3: glasshouse rows, vertical benches ----
im,d,rnd=base("GLASSHOUSE ROWS",9,74,240)
glasshouse(d,60,84,904,120)
for i in range(5):  # long bench rows with orchid shelves
    x=90+i*185
    d.rounded_rectangle([x,230,x+118,520],12,fill=(196,140,78),outline=INK,width=3)
    for j in range(6):
        y=252+j*46
        d.ellipse([x+16,y-14,x+48,y+14],fill=(47,174,95),outline=INK,width=2)
        d.ellipse([x+70,y-14,x+102,y+14],fill=(255,93,143) if j%2 else (255,176,32),outline=INK,width=2)
    if i%2==0: hedge(d,x-6,520,130,40,rnd)
gravel_band(d,[(240,540),(240,230)],44)   # loud aisle
moss_patch(d,612,300,120,190)
sign(d,672,292,"MOSS AISLE = SILENT",14,fill=(220,255,235))
for (x,y) in [(425,300),(795,420),(240,470)]:
    d.ellipse([x-52,y-18,x+52,y+18],fill=(127,212,232),outline=(255,255,255),width=3)
sign(d,425,268,"puddle splash ring 196",14)
sign(d,240,206,"GRAVEL AISLE SHOUTS",15,fill=(255,230,220))
cone(d,425,392,math.pi*1.5,230)
actor(d,425,392,PURPLE,GOLD,"INES 58% — turning to the splash")
rings(d,672,420,54,(20,140,90))
actor(d,672,420,GREEN,(13,92,70),"YOU · moss aisle, carrying $240")
orchid(d,880,268,"2nd ORCHID")
sign(d,880,330,"press 4: CARRY $480",15,fill=(255,230,240))
footer(d); save(im,"3-glasshouse-rows.jpg")

# ---- SHOT 4: stepped rooftop terraces, bank/carry at dawn ----
im,d,rnd=base("ROOFTOP TERRACES",12,41,480)
for i,(x,y,w) in enumerate([(40,470,420),(300,386,440),(560,302,420),(700,218,300)]):
    d.rounded_rectangle([x,y,x+w,y+84],14,fill=[(150,205,110),(126,200,80),(110,190,90),(140,210,120)][i],outline=INK,width=3)
    for j in range(8):
        fx=x+24+j*(w-48)/7
        d.ellipse([fx-9,y+12,fx+9,y+30],fill=rnd.choice([(255,93,143),(255,176,32),(255,255,255)]),outline=INK,width=1)
    hedge(d,x+w-170,y+40,150,36,rnd)
gravel_band(d,[(120,512),(520,428),(820,344),(940,260)],46)
moss_patch(d,330,470,240,58,"MOSS TERRACE = SILENT")
sign(d,512,150,"dawn in 41s: orchid wilts -$2/s — bank now or carry both?",18)
cone(d,838,300,math.pi*0.78,250)
actor(d,838,300,PURPLE,GOLD,"SABLE 81% wary")
cone(d,470,420,math.pi*0.15,200)
actor(d,470,420,(160,60,40),GOLD,"OTTO 22%")
rings(d,230,500,50,(20,140,90))
actor(d,230,500,GREEN,(13,92,70),"YOU · carrying $480")
# ladder exit left
for i in range(6): d.line([(66,470+i*16),(106,470+i*16)],fill=(138,90,43),width=5)
d.line([(66,462),(66,560)],fill=(138,90,43),width=6); d.line([(106,462),(106,560)],fill=(138,90,43),width=6)
sign(d,86,440,"EXIT LADDER",15)
sign(d,300,560,"bank $480 here — one heard step loses ALL",16,fill=(255,230,220))
footer(d,counts=True); save(im,"4-rooftop-terraces.jpg")
print("done")
