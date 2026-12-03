from pathlib import Path
from functools import lru_cache
import math, random, sys, csv
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageEnhance
ROOT=Path(__file__).resolve().parents[1]
W,H=1080,1920
INK='#181027'; PAPER='#fff8dc'; CY='#46f4e8'; PINK='#ff438d'; YEL='#ffdd43'; GR='#63f48d'; RED='#ff4f65'; PUR='#463075'
S=Path('/System/Library/Fonts/Supplemental')
@lru_cache(None)
def font(s,kind='display'):
    path,index={'display':(S/'Futura.ttc',4),'black':(S/'Arial Black.ttf',0),'body':(S/'Arial Rounded Bold.ttf',0),'mono':(Path('/System/Library/Fonts/Menlo.ttc'),1),'impact':(S/'Impact.ttf',0)}[kind]
    return ImageFont.truetype(str(path),int(s),index=index)
def bbox(t,f): return f.getbbox(t)
def txt(d,x,y,t,s,color=PAPER,kind='display',width=None,stroke=0,edge=INK):
    f=font(s,kind)
    while width and f.getlength(t)>width and s>10:
        s-=1; f=font(s,kind)
    l,top,r,b=f.getbbox(t);d.text((round(x-l),round(y-top)),t,font=f,fill=color,stroke_width=stroke,stroke_fill=edge)
    return r-l,b-top
def centered(d,cx,y,t,s,**kw):
    kind=kw.get('kind','display');lim=kw.get('width',None)
    while lim and font(s,kind).getlength(t)>lim:s-=1
    f=font(s,kind);bb=f.getbbox(t);return txt(d,cx-(bb[2]-bb[0])/2,y,t,s,**kw)
def rr(d,box,fill,outline=None,width=1,r=14):
    d.rounded_rectangle(tuple(map(int,box)),radius=r,fill=fill,outline=outline,width=width)
def plate(d,b,fill,edge=INK,sh=(6,8),r=18,w=5):
    x,y,X,Y=b; rr(d,(x+sh[0],y+sh[1],X+sh[0],Y+sh[1]),edge,r=r);rr(d,b,fill,edge,w,r)
def star(d,x,y,n,r1,r2,fill,outline=None,ang=0):
    p=[]
    for j in range(n*2):
        a=ang+j*math.pi/n; rad=r1 if j%2==0 else r2
        p.append((x+math.cos(a)*rad,y+math.sin(a)*rad))
    d.polygon(p,fill=fill)
    if outline:d.line(p+[p[0]],fill=outline,width=4,joint='curve')
def poly(d,p,fill,outline=INK,w=6):
    d.polygon(p,fill=fill)
    if outline:d.line(p+[p[0]],fill=outline,width=w,joint='curve')
def mark(im,box):
    x,y,w,h=box;im.paste(LOGO.resize((w,h),Image.Resampling.LANCZOS),(x,y))
logo_img=Image.open(ROOT/'assets/clipfarm-mark-512.png').convert('RGB')
# Remove only the solid exterior black padding in the supplied square brand asset.
M=np.asarray(logo_img); unblack=np.max(M,axis=2)>55
ys,xs=np.where(unblack);LOGO=logo_img.crop((xs.min()-3,ys.min()-3,xs.max()+4,ys.max()+4))
def stamp(im,x,y,text,bg,angle=0,size=28,fg=INK):
    f=font(size,'black'); w=math.ceil(f.getlength(text))+40;h=size+23
    a=Image.new('RGBA',(w+9,h+10));d=ImageDraw.Draw(a)
    plate(d,(1,1,w-1,h-1),bg,r=9,w=3,sh=(4,5));centered(d,w/2,9,text,size,kind='black',color=fg)
    a=a.rotate(angle,resample=Image.Resampling.BICUBIC,expand=True)
    im.paste(a,(int(x),int(y)),a)
def slanted_title(im,x,y,words,maxw,target_h):
    # Letterpress-style offset shadow, dark keyline, and a right lean.
    f=font(178,'display');w=round(sum(f.getlength(t) for t,c in words))+72
    a=Image.new('RGBA',(w,230));d=ImageDraw.Draw(a)
    for dx,dy,stroke,shadow in [(7,10,10,True),(0,0,8,False)]:
        xx=16
        for t,col in words:
            d.text((xx+dx,dy+8),t,font=f,anchor='lt',fill=INK if shadow else col,stroke_width=stroke,stroke_fill=INK)
            xx+=f.getlength(t)
    a=a.transform((w+45,230),Image.Transform.AFFINE,(1,.11,-24,0,1,0),Image.Resampling.BICUBIC)
    a=a.crop(a.getbbox()).resize((maxw,target_h),Image.Resampling.LANCZOS)
    im.paste(a,(x,y),a)
def ambient():
    im=Image.new('RGB',(W,H),'#52318c');d=ImageDraw.Draw(im)
    # Two-tone printed rays with an irregular edge and dot screens.
    center=(340,1010)
    for j in range(32):
        a=j*math.tau/32; b=a+math.tau/75
        d.polygon([center,(center[0]+2500*math.cos(a),center[1]+2500*math.sin(a)),(center[0]+2500*math.cos(b),center[1]+2500*math.sin(b))],fill='#60379d' if j%2 else '#412875')
    for row,y in enumerate(range(-8,H+15,16)):
        for x in range(-8+(row%2)*8,W+16,16):
            rr0=1+int(3*(.5+.5*math.sin(x*.009+y*.005)))
            d.ellipse((x-rr0,y-rr0,x+rr0,y+rr0),fill='#402663')
    # Off-register margins, comic bolt, and cropped arcade checkerboard.
    for y in (50,691,1247,1620):
        poly(d,[(-40,y+35),(75,y-10),(25,y+56),(98,y+38),(-30,y+173),(5,y+86)],CY if y%2 else PINK,w=5)
    poly(d,[(1120,110),(971,296),(1029,294),(960,427),(1110,273),(1057,281)],YEL,w=8)
    star(d,1055,1100,12,115,58,PINK,INK,.07)
    star(d,35,1480,4,67,16,YEL,INK,.2)
    d.polygon([(0,1772),(1080,1570),(1080,1920),(0,1920)],fill=INK)
    d.polygon([(0,1787),(1080,1585),(1080,1920),(0,1920)],fill='#7448b4')
    for i in range(-2,19):
        for j in range(6):
            if (i+j)%2==0:
                x=i*74+j*18;y=1800-i*14+j*54
                d.polygon([(x,y),(x+74,y-14),(x+92,y+40),(x+18,y+54)],fill='#49327a')
    for x,y,s in [(51,355,19),(985,566,27),(991,1446,25),(112,1660,21),(965,1576,14),(47,53,11)]:
        star(d,x,y,4,s,s*.27,PAPER,None,-math.pi/2)
    return im
LEFT,RIGHT=102,912
def pin(i):
    if i<45:return LEFT
    if i<=164:
        pos=LEFT+(RIGHT-LEFT)*(i-45)/119
        delta=i-124
        if 0<abs(delta)<7:
            pos+=math.copysign(12*(7-abs(delta))/6,delta)
        return round(pos)
    if i<200:return RIGHT
    # Snap in two positions over the green zone, with an eased settle on the stop.
    return int([912,861,754,594,405,246,146,111,102,102][i-200])
GX=pin(124); G0,G1=GX-13,GX+13
def base():
    im=ambient();d=ImageDraw.Draw(im)
    # Printed masthead and two-line challenge headline.
    rr(d,(70,66,412,113),INK,r=22)
    d.polygon([(88,79),(88,99),(104,89)],fill=CY)
    txt(d,118,80,'PAUSE CHALLENGE',22,CY,'black')
    for j in range(3):poly(d,[(836+j*27,80),(851+j*27,80),(839+j*27,102),(824+j*27,102)],PINK,None)
    slanted_title(im,65,126,[('ONLY 1% CAN CLIP',PAPER)],870,105)
    slanted_title(im,61,225,[('THE ',PAPER),('BEST ',YEL),('MOMENT!',PAPER)],888,118)
    plate(d,(61,362,953,520),PAPER,r=22,sh=(8,9))
    rr(d,(88,380,137,417),INK,r=7)
    d.rectangle((103,389,109,407),fill=PAPER);d.rectangle((117,389,123,407),fill=PAPER)
    txt(d,149,389,'pause at the best clip',28,INK,'body',width=402)
    rr(d,(GX-72,373,GX+74,411),INK,r=8)
    centered(d,GX,383,'BEST CLIP',23,color=GR,kind='black')
    d.polygon([(GX-8,409),(GX+8,409),(GX,421)],fill=INK)
    rr(d,(83,423,932,479),INK,r=15);rr(d,(90,430,925,472),YEL,r=8)
    rr(d,(815,430,925,472),RED,r=8);d.rectangle((815,430,836,472),fill=RED)
    for x in range(826,908,17):d.line((x,466,x+13,436),fill='#c92e53',width=4)
    for x in range(110,812,25):d.line((x,464,x,471),fill='#c49134',width=2)
    d.rectangle((G0-2,430,G1+2,472),fill=INK);d.rectangle((G0,430,G1,472),fill='#18bd67')
    for x in range(89,930,25):d.line((x,492,x,499 if (x-89)%100==0 else 496),fill='#836f85',width=2)
    # Live chat alarm is printed as a raised vinyl sticker.
    plate(d,(242,535,768,594),PINK,r=28,sh=(4,5))
    for x in (265,275,285):d.line((x,566,x+4,555,x+8,571),fill=INK,width=3)
    centered(d,523,549,'CHAT IS GOING CRAZY?!',34,color=INK,kind='display',width=420)
    # Stream player, dark case with cyan edge and metal corner rivets.
    plate(d,(54,612,961,1447),CY,r=26,sh=(11,13),w=7)
    rr(d,(67,625,948,1434),INK,r=19)
    rr(d,(86,642,191,680),RED,r=13);d.ellipse((98,655,110,667),fill=PAPER);txt(d,120,651,'LIVE',22,PAPER,'black')
    txt(d,211,648,'IShowSpeed',32,PAPER,'body')
    for j,hh in enumerate([7,12,18,25]):d.rectangle((855+j*12,670-hh,862+j*12,670),fill=CY)
    for x in (73,940):
        for y in (633,1426):d.ellipse((x-3,y-3,x+3,y+3),fill='#d8d3eb')
    # Permanently mounted sponsor badge.
    plate(d,(264,1490,754,1625),INK,edge='#130f20',r=31,sh=(7,9),w=4)
    rr(d,(270,1496,748,1619),None,PAPER,3,25)
    mark(im,(296,1507,57,100));d.line((376,1515,376,1601),fill='#574f50',width=2)
    txt(d,399,1531,'Clip Farm',65,PAPER,'body',width=309)
    for x,y,a in [(233,1520,-1),(787,1515,1)]:
        for j in range(3):d.line((x,y+j*20,x+a*(18+(j%2)*10),y+j*20+(j-1)*8),fill=YEL,width=5)
    return im

PW,PH=709,420
def resized(im,size):
    return im.resize(size,Image.Resampling.LANCZOS)
def cropfit(image,box):
    return ImageOps.fit(image.crop(tuple(round(v) for v in box)),(PW,PH),method=Image.Resampling.LANCZOS)
def read(p):return Image.open(ROOT/p).convert('RGB')
T={k:read('refs/thumb-'+k+'.jpg') for k in ('IoNs8Bdc1Tw','AtbESdM3bBs','YQMtjYYlZEI','d4HyqLRI18s')}
portrait=read('assets/ishowspeed.jpg')
def in2(coords):return tuple(c*2 for c in coords)
def cutout(key,pts):
    im=T[key].convert('RGBA');mask=Image.new('L',im.size);dr=ImageDraw.Draw(mask)
    dr.polygon([(x*2,y*2) for x,y in pts],fill=255);im.putalpha(mask);return im.crop(mask.getbbox())
intro_cut=cutout('AtbESdM3bBs',[(105,262),(126,251),(177,238),(208,218),(212,207),(192,217),(178,211),(147,183),(139,153),(140,143),(128,124),(118,103),(117,72),(123,42),(139,19),(153,0),(292,0),(309,13),(331,36),(340,58),(344,86),(343,115),(335,124),(328,129),(324,140),(328,165),(335,180),(334,203),(330,214),(378,218),(388,230),(393,262)])
win_cut=cutout('IoNs8Bdc1Tw',[(0,201),(34,198),(62,182),(62,151),(68,117),(83,95),(96,77),(99,43),(122,18),(137,0),(539,0),(553,13),(565,17),(573,62),(583,96),(579,142),(565,185),(558,197),(640,199),(640,360),(0,360)])
def burst(size,c1,c2,center):
    w,h=size;im=Image.new('RGB',size,c1);d=ImageDraw.Draw(im)
    for j in range(25):
        a=j*math.tau/25;b=a+.095
        d.polygon([center,(center[0]+1400*math.cos(a),center[1]+1400*math.sin(a)),(center[0]+1400*math.cos(b),center[1]+1400*math.sin(b))],fill=c2)
    for iy,y in enumerate(range(0,h,14)):
        for x in range((iy%2)*7,w,14):
            if abs(x-w*.5)>w*.31:d.ellipse((x,y,x+3,y+3),fill=INK)
    return im
def stick(panel,source,size,pos,edge=6):
    a=resized(source,size);alpha=a.getchannel('A');bg=Image.new('RGBA',(size[0]+2*edge,size[1]+2*edge))
    bg.paste(a,(edge,edge));ma=bg.getchannel('A');outer=ma.filter(ImageFilter.MaxFilter(edge*2+1))
    x,y=pos;panel.paste(INK,(x-edge+5,y-edge+6),outer);panel.paste(PAPER,(x-edge,y-edge),outer);panel.paste(a,pos,alpha)
def hero(which):
    if which=='win':
        im=burst((PW,PH),'#ffb522','#ffe986',(350,205))
        stick(im,win_cut,(752,423),(-22,-2),5)
        rng=random.Random(124);d=ImageDraw.Draw(im)
        for j in range(43):
            x=rng.choice([rng.randint(0,120),rng.randint(578,705)]);y=rng.randint(5,403);color=rng.choice([PINK,CY,PAPER,'#a241dd',GR])
            if j%5==0:star(d,x,y,4,11,3,PAPER,INK,.04)
            else:poly(d,[(x,y),(x+5,y-3),(x+11,y+9),(x+6,y+12)],color,None)
    else:
        im=burst((PW,PH),'#3ad9d0','#a0f1d8',(385,217))
        stick(im,intro_cut,(470,440),(188,-9),6)
        d=ImageDraw.Draw(im)
        for x,y,r in [(113,120,17),(610,190,21),(174,269,11),(665,295,13)]:star(d,x,y,4,r,r*.25,PAPER,INK,-1.5)
    return im
FACES={
    'studio':cropfit(T['YQMtjYYlZEI'],in2((296,47,633,253))),
    'shock':cropfit(T['d4HyqLRI18s'],in2((37,0,291,254))),
    'field':cropfit(T['AtbESdM3bBs'],in2((60,0,460,257))),
    'mic':cropfit(read('work/itufA-_V9qw_9.jpg'),(0,410,440,707)),
    'reading':cropfit(read('work/itufA-_V9qw_14.jpg'),(0,523,314,718)),
    'stream':cropfit(read('work/itufA-_V9qw_4.jpg'),(0,414,450,718)),
    'arms':cropfit(read('work/itufA-_V9qw_29.jpg'),(0,404,441,716)),
    'portrait':cropfit(portrait,(447,393,2580,2079)),
    'forehead':cropfit(T['d4HyqLRI18s'],in2((61,0,264,86))),
    'game':cropfit(read('work/itufA-_V9qw_20.jpg'),(214,6,967,484)),
}
HERO=hero('intro');WIN=hero('win')
reasons={
'buffer':('the buffering screen.','stream'),'spam':('the entire chat yelling W.','studio'),
'brb':('his be-right-back screen.','portrait'),'air':('three pixels of dead air.','stream'),
'late02':('0.2 seconds too late.','arms'),'before':('the moment before the moment.','shock'),
'forehead':('his forehead. Great framing.','forehead'),'freeze':('a frozen scream.','mic'),
'ad':('the unskippable ad.','studio'),'blur':('the blur in 4K.','field'),
'load':('a loading bar with stage fright.','reading'),'sponsor':('the sponsor read.','portrait'),
'mute':('the mute button.','mic'),'reading':('him reading your typo.','reading'),
'fall':('the camera falling over.','studio'),'ahh':('all twelve vowels in AHH.','arms'),
'game':('the GAME OVER screen.','game'),'early':('0.03s too early.','studio'),
'late':('0.03s too late.','arms'),'zoom':('his left nostril in widescreen.','shock')}
# 39 three-frame holds + one two-frame hold, and one single winning frame.
order=['buffer','forehead','spam','mute','brb','fall','reading','blur','ahh','game','ad','before','air','sponsor','load','freeze','late02','zoom','spam','forehead','mute','buffer','game','ahh','fall','early']
order2=['late','brb','blur','reading','ad','freeze','zoom','before','sponsor','air','late02','load','ahh']
def state(i):
    if i<45:return 'intro'
    if i<120:return order[(i-45)//3]
    if i<124:return 'early'
    if i==124:return 'win'
    if i<161:return order2[(i-125)//3]
    if i<165:return 'ahh'
    return 'outro'
def screen_card(im,label,fg=PAPER,bg=INK,center=(PW//2,PH//2),size=38):
    d=ImageDraw.Draw(im);w=min(PW-24,math.ceil(font(size,'black').getlength(label))+44);h=size+34;x,y=center
    plate(d,(x-w//2,y-h//2,x+w//2,y+h//2),bg,r=10,w=4,sh=(4,5))
    centered(d,x,y-size*.37,label,size,color=fg,kind='black',width=w-23)
@lru_cache(None)
def moment(key):
    desc,source=reasons[key];im=FACES[source].copy();d=ImageDraw.Draw(im)
    if key=='buffer':
        im=ImageEnhance.Brightness(ImageOps.grayscale(im).convert('RGB')).enhance(.63);d=ImageDraw.Draw(im)
        for j in range(10):
            a=math.tau*j/10;x=PW/2+49*math.cos(a);y=PH/2+49*math.sin(a);v=85+j*18
            d.ellipse((x-8,y-8,x+8,y+8),fill=(v,v,v))
    elif key=='spam':
        for x,y,t,b,a in [(17,20,'W',CY,9),(460,19,'CLIP IT',YEL,-6),(60,216,'W W W',PAPER,4),(411,276,'SPEEEED',PINK,7),(137,101,'W',YEL,-9)]:stamp(im,x,y,t,b,a,30)
    elif key in ['brb','ad','sponsor']:
        if key=='brb':
            for j,col in enumerate([CY,YEL,GR,PINK,'#9763e6']):d.rectangle((j*142,0,(j+1)*142,39),fill=col)
            screen_card(im,'BE RIGHT BACK',bg=CY,fg=INK,center=(PW//2,290))
        elif key=='ad':
            screen_card(im,'Ad break',center=(160,270),size=37);screen_card(im,'Skip in 5',center=(571,349),size=24,fg=INK,bg=YEL)
        else:
            stamp(im,30,270,'PAID PROMOTION',YEL,3,30);d.rectangle((0,367,PW,PH),fill=INK);txt(d,22,382,'a word from our sponsor...',21,PAPER,'mono')
    elif key=='air':
        im=ImageEnhance.Brightness(im).enhance(.59);d=ImageDraw.Draw(im)
        d.line((60,263,640,263),fill=CY,width=4);txt(d,59,284,'ROOM TONE',24,CY,'mono')
    elif key in ['late02','before','early','late']:
        msg={'late02':'+0.20 s','before':'STANDBY','early':'−0.03 s','late':'+0.03 s'}[key];stamp(im,25,290,msg,YEL if key in ('before','early') else PINK,5,37)
    elif key=='forehead':
        for x,y,dx,dy in [(90,65,1,1),(616,65,-1,1),(90,348,1,-1),(616,348,-1,-1)]:
            d.line((x+dx*48,y,x,y,x,y+dy*40),fill=CY,width=7)
    elif key=='freeze':
        for y,sh in [(44,35),(110,-21),(216,42),(260,-35)]:
            im.paste(Image.fromarray(np.roll(np.asarray(im.crop((0,y,PW,y+18))),sh,axis=1)),(0,y))
        stamp(im,32,270,'FRAME HOLD',CY,-3,25)
    elif key=='blur':
        im=im.filter(ImageFilter.GaussianBlur(12));stamp(im,28,280,'FOCUS?',PAPER,5,37)
    elif key=='load':
        screen_card(im,'LOADING',center=(PW//2,287));d=ImageDraw.Draw(im);rr(d,(157,333,552,361),INK,r=8);rr(d,(163,339,224,355),CY,r=4)
    elif key=='mute':
        d.ellipse((270,140,420,290),fill=INK,outline=PAPER,width=5)
        poly(d,[(294,204),(311,204),(335,182),(335,242),(311,223),(294,223)],PAPER,None)
        d.line((353,197,383,232),fill=RED,width=9);d.line((383,197,353,232),fill=RED,width=9)
    elif key=='reading':stamp(im,33,289,'chat: hlelo sped',PAPER,3,27)
    elif key=='fall':
        im=im.rotate(-30,resample=Image.Resampling.BICUBIC,fillcolor='#2b173d')
        stamp(im,22,301,'CAMERA LOST',YEL,4,25)
    elif key=='ahh':
        d.rectangle((0,322,PW,PH),fill=INK);txt(d,18,346,'AHH',44,YEL)
        for j in range(51):
            bh=8+int(26*abs(math.sin(j*.76))*abs(math.cos(j*.16)));x=143+j*10;d.line((x,370-bh,x,370+bh),fill=PINK if j%9<3 else CY,width=5)
    elif key=='zoom':
        im=cropfit(T['d4HyqLRI18s'],in2((127,80,233,153)))
        stamp(im,30,288,'EXTREME ZOOM',PAPER,2,26)
    # Faint raster lines mimic the capture monitor without obscuring the original face.
    over=Image.new('RGBA',im.size);od=ImageDraw.Draw(over)
    for y in range(2,PH,7):od.line((0,y,PW,y),fill=(23,14,32,17))
    im.paste(over,(0,0),over)
    return im
BASE=base()
chat_words=['W','CLIP IT','SPEEEED','W W W','PAUSE!','NO WAY','AGAIN','CLIP IT']
def chat(im,i):
    d=ImageDraw.Draw(im);x=800;rr(d,(x,697,930,1115),'#322641',r=9)
    txt(d,815,715,'CHAT',23,PAPER,'black')
    d.line((815,750,915,750),fill='#64536c',width=2)
    idx=max(0,(min(i,164)-45)//6) if 45<=i<165 else 0
    for j in range(6):
        y=771+j*55;col=(CY,PINK,YEL,'#bb9bed')[j%4]
        rr(d,(815,y,827,y+8),col,r=2);d.line((833,y+4,857+(j%3)*10,y+4),fill='#9e8ba7',width=3)
        txt(d,815,y+14,chat_words[(j+idx)%len(chat_words)],24,PAPER,'display',width=102)
def draw_pin(d,i):
    x=pin(i)
    d.line((x,432,x,469),fill=INK,width=4)
    p=[(x,461),(x+16,480),(x+9,480),(x+9,500),(x-9,500),(x-9,480),(x-16,480)]
    poly(d,[(a+2,b+3) for a,b in p],INK,None)
    poly(d,p,'#ffffff',INK,4)
def progress(d,i):
    d.line((93,1404,915,1404),fill='#675b70',width=6)
    d.line((93,1404,95+round(818*i/209),1404),fill=PINK,width=6)
    p=95+round(818*i/209);d.ellipse((p-5,1399,p+5,1409),fill=PAPER)
def facepanel(i,key):
    if key=='win':return WIN.copy()
    if key in reasons:return moment(key)
    im=HERO.copy();d=ImageDraw.Draw(im)
    if key=='intro':
        num=3-i//15
        d.ellipse((22,18,143,139),fill=INK,outline=PAPER,width=5)
        centered(d,82,38,str(num),96,color=YEL)
        for j in range(3):
            rr(d,(33+j*34,157,61+j*34,169),PINK if j<num else INK,r=4)
    elif key=='outro':
        stamp(im,14,22,'REPLAY',YEL,5,32)
    return im
def icon(d,x,y,good=False):
    rr(d,(x,y,x+74,y+74),INK,r=16)
    if good:d.line([(x+16,y+39),(x+31,y+53),(x+60,y+21)],fill=GR,width=9,joint='curve')
    else:
        d.line((x+22,y+21,x+53,y+54),fill=RED,width=10)
        d.line((x+53,y+21,x+22,y+54),fill=RED,width=10)
def card(im,i,key):
    d=ImageDraw.Draw(im)
    if key=='win':
        rr(d,(83,1131,930,1380),YEL,INK,2,13)
        icon(d,101,1143,True);txt(d,190,1153,'CONGRATS, YOU WON!',77,INK,width=716)
        d.line((101,1231,911,1231),fill=INK,width=4)
        rr(d,(103,1246,187,1364),INK,r=12);mark(im,(116,1253,59,105))
        txt(d,210,1257,'comment below for a code to',43,INK,'body',width=690)
        txt(d,210,1311,'have free two hours on Clip Farm',43,INK,'body',width=693)
    elif key in reasons:
        rr(d,(83,1131,930,1380),PAPER,r=13)
        rr(d,(83,1131,930,1241),RED,r=13);d.rectangle((83,1221,930,1241),fill=RED)
        icon(d,100,1148,False);txt(d,193,1147,'MISSED IT!',90,INK,width=609)
        txt(d,106,1263,'YOU CLIPPED',22,'#74425d','black')
        txt(d,105,1303,reasons[key][0],48,INK,'body',width=794)
    else:
        rr(d,(83,1131,930,1380),PAPER,r=13)
        if key=='intro':
            txt(d,104,1155,'PAUSE AT',73,INK)
            txt(d,102,1242,'THE BEST CLIP',114,INK,width=792)
            # Decorative video transport icon aligned opposite the first line.
            for j in range(2):rr(d,(827+j*25,1156,845+j*25,1212),PINK,r=3)
        else:
            txt(d,105,1146,'MISSED IT?',39,INK)
            d.arc((841,1149,881,1186),start=185,end=515,fill=INK,width=5)
            d.polygon([(839,1146),(840,1164),(855,1159)],fill=INK)
            txt(d,103,1196,'REPLAY & PAUSE',91,INK,width=796)
            txt(d,105,1320,'screenshot it and comment',36,'#6d305c','body')
def render_core(i):
    im=BASE.copy();d=ImageDraw.Draw(im);key=state(i)
    draw_pin(d,i);im.paste(facepanel(i,key),(84,697));chat(im,i);card(im,i,key);progress(d,i)
    if key=='win':
        stamp(im,91,704,'BEST CLIP',GR,4,29)
        # Green check on the winning photo label.
        d.ellipse((309,711,351,753),fill=INK,outline=GR,width=3)
        d.line([(317,732),(325,741),(343,721)],fill=GR,width=5,joint='curve')
    return im
def render(i):
    if i==209:return render_core(0)
    a=render_core(i)
    if i>=206:
        home=render_core(0)
        # Return the player on a ticker-like wipe, uncovering clean top-to-bottom bands.
        amount=[.14,.44,.77][i-206];y=694+round((1420-694)*amount)
        a.paste(home.crop((75,694,937,y)),(75,694))
    return a
if __name__=='__main__':
    preview='--preview' in sys.argv;dest=ROOT/'work'/('preview' if preview else 'originals');dest.mkdir(exist_ok=True)
    frames=[0,60,88,123,124,125,170,209] if preview else range(210)
    for i in frames:
        im=render(i);im.save(dest/f'{i:03d}.png',compress_level=2)
    if preview:
        sheet=Image.new('RGB',(4*270,2*480))
        for j,i in enumerate(frames):sheet.paste(resized(Image.open(dest/f'{i:03d}.png'),(270,480)),(j%4*270,j//4*480))
        sheet.save(ROOT/'work/preview.jpg',quality=95)
