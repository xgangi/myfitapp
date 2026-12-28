"""Hareket çizimleri. Çalıştır: python3 araclar/cizimler.py  ->  cizimler.json
Her hareket iki kare: başlangıç ve bitiş. Renkler sayfanın değişkenlerinden gelir."""
import json, os
INK,FAR,EQ,KIT,LINE,WALL,SURF='currentColor','var(--c-uzak)','var(--c-alet)','var(--c-kit)','var(--c-zemin)','var(--c-duvar)','var(--c-yuzey)'
def L(p,c=INK,w=9,extra=''):
    return f'<polyline points="{" ".join(f"{x},{y}" for x,y in p)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
def C(d,c=INK,w=13): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
def H(x,y,r=12): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/>'
def plate(x,y): return f'<circle cx="{x}" cy="{y}" r="24" fill="{EQ}" fill-opacity=".16" stroke="{EQ}" stroke-width="3"/><circle cx="{x}" cy="{y}" r="5" fill="{EQ}"/>'
def db(x,y): return L([(x-12,y),(x+12,y)],EQ,4)+L([(x-13,y-6),(x-13,y+6)],EQ,8)+L([(x+13,y-6),(x+13,y+6)],EQ,8)
def arr(p): return L(p,EQ,2.5,'stroke-dasharray="6 5" marker-end="url(#ok)"')
def G(y,a=40,b=300): return L([(a,y),(b,y)],LINE,2)
def bench(y,g,a,b): return L([(a,y),(b,y)],KIT,8)+L([(a+15,y),(a+15,g)],KIT,4)+L([(b-15,y),(b-15,g)],KIT,4)
P={}
def add(k,ad,top,h,*kare): P[k]=dict(ad=ad,top=top,h=h,kare=[list(x) for x in kare])

def b(arm,plt,ar): return G(180)+bench(128,180,80,205)+H(94,110)+L([(118,114),(182,116),(226,122),(228,176),(242,176)])+plate(*plt)+L(arm)+arr(ar)
add('bench','Bench press',20,166,('Kollar düz, bar omuz üstünde',b([(118,114),(120,82),(120,52)],(120,50),[(165,50),(172,88)])),('Bar göğsün alt kısmına değer',b([(118,114),(140,136),(142,104)],(142,98),[(182,92),(172,54)])))
def pu(s,h,el,pad,ar):
    return G(236)+L([(80,52),(260,52)],EQ,6)+L([(170,pad),(170,236)],KIT,5)+L([(130,pad),(210,pad)],KIT,8)+H(170,h)+L([(150,s),(190,s),(181,s+58),(159,s+58),(150,s)])+L([(150,s),(170-el[0],el[1]),(126,52)])+L([(190,s),(170+el[0],el[1]),(214,52)])+L([(161,s+58),(158,pad-9)])+L([(179,s+58),(182,pad-9)])+arr(ar)
add('pullup','Yardımlı barfiks',26,216,('Dizler pedde, kollar uzun',pu(106,82,(32,80),208,[(262,170),(262,110)])),('Çene bar hizasında, dirsekler aşağı',pu(72,46,(50,94),174,[(262,110),(262,170)])))
def row(arm,d,ar): return G(184)+L([(118,84),(100,122)],FAR)+L([(186,90),(192,122),(236,122)],FAR)+bench(130,184,80,250)+H(94,74)+L([(118,84),(186,90)],INK,13)+L([(186,90),(206,134),(200,180),(188,180)])+L(arm)+db(*d)+arr(ar)
add('row','Tek kol dambıl row',50,140,('Kol aşağıda, sırt düz',row([(118,84),(122,116),(124,146)],(124,150),[(150,152),(168,122)])),('Dambılı kalçaya çek',row([(118,84),(152,64),(158,98)],(160,102),[(66,104),(66,140)])))
def rf(l,r,ar):
    lh,rh=l[-1],r[-1]
    return L([(70,40),(70,60)],KIT,14)+L([(270,40),(270,60)],KIT,14)+L([(270,50),lh],EQ,2.5)+L([(70,50),rh],EQ,2.5)+L([(140,160),(200,160)],INK,20)+L(l)+L(r)+f'<circle cx="170" cy="158" r="15" fill="{INK}" stroke="{SURF}" stroke-width="3"/>'+''.join(arr(a) for a in ar)
add('revfly','Kablo reverse fly, üstten bakış',26,156,('Kollar önde, kablolar çapraz',rf([(140,160),(144,126),(156,98)],[(200,160),(196,126),(184,98)],[[(138,92),(98,122)],[(202,92),(242,122)]])),('Kolları omuz hizasında yana aç',rf([(140,160),(108,148),(78,146)],[(200,160),(232,148),(262,146)],[])))
def pd(hand,ar): return G(232)+L([(268,232),(268,24),(212,24)],KIT,7)+L([(212,24),hand],EQ,2.5)+H(166,48)+L([(160,76),(156,138)],INK,14)+L([(156,138),(162,184),(156,228),(172,228)])+L([(160,76),(164,112)],SURF,13)+L([(160,76),(164,112),hand])+L([(hand[0]-7,hand[1]-5),(hand[0]+9,hand[1]+5)],EQ,6)+arr(ar)
add('pushdown','Triceps pushdown',14,224,('Dirsek gövdede, ön kol yukarıda',pd((194,94),[(222,98),(214,140)])),('Kolu aşağıda tam aç',pd((184,142),[(214,140),(222,98)])))
def lie(x): return G(172)+x
add('deadbug','Dead bug',74,106,('Kollar ve dizler yukarıda',lie(H(90,156)+L([(114,160),(176,162)],INK,13)+L([(110,160),(106,98)],FAR)+L([(180,160),(184,112),(228,110)],FAR)+L([(116,160),(118,98)])+L([(176,162),(174,116),(218,116)]))),('Zıt kol ve bacağı uzat, bel yerde',lie(L([(112,156),(82,136),(52,142)],FAR)+H(90,156)+L([(114,160),(176,162)],INK,13)+L([(180,160),(184,112),(228,110)],FAR)+L([(116,160),(118,98)])+L([(176,162),(222,150),(268,154)])+arr([(92,100),(58,122)])+arr([(244,118),(268,140)]))))
def sp(s,h): return G(172)+L([(236,164),(272,166)],FAR)+H(s[0]-17,s[1]-18)+L([s,h],INK,13)+L([h,(230,163)])+L([s,(120,164),(148,166)])+L([s,(s[0]+36,s[1]-8),(h[0]-4,h[1]-8)],FAR,7)
add('sideplank','Dizden side plank',68,112,('Dirsek omuz altında, kalça yerde',sp((124,112),(180,160))+arr([(196,146),(196,118)])),('Kalçayı kaldır, düz çizgide bekle',sp((120,110),(178,138))))
add('revcrunch','Reverse crunch',58,122,('Dizler kalça üstünde',lie(H(90,156)+L([(114,160),(176,162)],INK,13)+L([(114,160),(150,167),(172,167)],FAR,7)+L([(176,162),(180,116),(224,116)]))),('Kalçayı karınla yerden kaldır',lie(H(90,156)+L([(114,160),(150,158),(170,138)],INK,13)+L([(114,162),(150,168),(172,168)],FAR,7)+L([(170,138),(140,104),(172,74)])+arr([(212,150),(200,108)]))))
# mobilite ve esneme
def quad(c,head,a=''): return G(172)+C(f'M112 106Q{c[0]} {c[1]} 196 106')+H(*head)+L([(112,106),(112,166)])+L([(196,106),(196,164),(244,167)])+a
add('kedideve','Kedi-deve',26,154,('Sırtı yukarı yuvarla',quad((154,62),(94,126),arr([(154,60),(154,34)]))),('Göğsü aç, beli yumuşakça çukurlaştır',quad((154,136),(92,90),arr([(154,84),(154,110)]))))
def rot(el,ha,a): return G(172)+L([(116,106),(122,166)],FAR)+C('M112 106L196 106')+H(92,98)+L([(196,106),(196,164),(244,167)])+L([(112,106),el,ha])+arr(a)
add('torakal','Torakal rotasyon',46,134,('El ensede, dirsek aşağı',rot((130,142),(98,112),[(154,146),(160,122)])),('Dirseği ve göğsü yukarı döndür',rot((124,62),(98,84),[(150,84),(150,58)])))
def lunge(arm,a=''): return G(172)+L([(180,130),(118,122),(114,167),(98,167)],FAR)+L([(126,104),(146,166)],FAR)+L([(180,130),(126,104)],INK,13)+L([(180,130),(226,154),(268,164)])+H(106,92)+L(arm)+a
add('esnetme','Dünyanın en iyi esnetmesi',30,150,('Uzun hamle, eller yerde',lunge([(126,104),(138,166)])),('Gövdeyi döndür, kolu yukarı uzat',lunge([(126,104),(128,72),(132,42)],arr([(160,92),(154,54)]))))
def wall(e,h,a): return f'<rect x="70" y="4" width="200" height="228" fill="{WALL}"/>'+G(232)+on(e,h)+arr(a)
def on(e,h): return H(170,56)+L([(150,82),(190,82),(181,140),(159,140),(150,82)])+L([(161,140),(158,228)])+L([(179,140),(182,228)])+L([(150,82),(170-e[0],e[1]),(170-h[0],h[1])])+L([(190,82),(170+e[0],e[1]),(170+h[0],h[1])])
add('duvar','Duvarda kol kaydırma',2,236,('Sırt duvarda, dirsekler bükülü',wall((46,104),(50,70),[(246,86),(246,50)])),('Kolları duvardan ayırmadan yukarı kaydır',wall((40,52),(46,18),[(246,50),(246,86)])))
def scap(y,c,a): return G(172)+C(f'M118 {y}Q150 {c} 194 132')+H(97,y-2)+L([(118,y),(118,166)])+L([(194,132),(266,162),(266,168)])+arr(a)
add('skapular','Skapular şınav',44,136,('Kollar düz, kürekler yaklaşır',scap(122,126,[(152,100),(152,76)])),('Yeri it, kürekler uzaklaşır',scap(106,88,[(152,56),(152,80)])))
add('goguslat','Göğüs ve lat esnetme',6,234,('Göğüs: ön kol kasada, gövde öne',G(232)+L([(124,14),(124,232)],KIT,10)+H(180,54)+L([(172,82),(162,142)],INK,13)+L([(162,142),(192,184),(196,228),(210,228)])+L([(162,142),(150,186),(130,226)],FAR)+L([(172,82),(136,84),(134,46)])+arr([(206,104),(244,104)])),('Lat: bara tutun, kalçayı geriye ver',G(232)+L([(84,40),(84,232)],KIT,8)+H(142,138)+L([(150,118),(214,120)],INK,13)+L([(214,120),(206,176),(212,228),(196,228)])+L([(150,118),(120,112),(88,108)])+arr([(232,120),(270,120)])))
add('kalcahams','Kalça fleksörü ve hamstring',46,194,('Kalça fleksörü: kalçayı öne it',G(232)+L([(168,180),(118,178),(114,228),(98,228)],FAR)+H(168,92)+L([(168,118),(168,180)],INK,13)+L([(168,180),(186,226),(236,228)])+L([(168,118),(192,146),(174,172)],KIT,8)+arr([(142,156),(104,156)])),('Hamstring: topuk sehpada, sırt düz öne eğil',G(232)+bench(169,232,60,140)+L([(196,140),(110,160),(106,146)],FAR)+L([(196,140),(200,186),(198,228),(182,228)])+H(136,72)+L([(196,140),(152,92)],INK,13)+L([(152,92),(146,122),(134,146)])+arr([(114,70),(92,98)])))
# ana hareketler
def bar(y): return L([(70,y),(270,y)],EQ,5)+L([(84,y-20),(84,y+20)],EQ,9)+L([(256,y-20),(256,y+20)],EQ,9)
add('ohp','Ayakta omuz press',-14,252,('Bar köprücük kemiğinde, karın ve kalça sıkı',G(232)+on((38,112),(34,82))+bar(82)+arr([(296,82),(296,36)])),('Bar başın üstünde, kollar düz',G(232)+on((30,46),(34,14))+bar(12)+arr([(296,24),(296,70)])))
def yan(foot,knee,hip,sh,head,plt,hand=None,el=None,ar=None):
    return G(232)+(plate(*plt) if not hand else '')+L([hip,knee,foot,(foot[0]+18,228)])+L([sh,hip],INK,13)+H(*head)+(plate(*plt)+L([sh]+([el] if el else [])+[hand]) if hand else L([sh,(sh[0]+16,sh[1]+22),(sh[0]-4,sh[1]+4)],INK,7))+(arr(ar) if ar else '')
add('squat','Barlı squat',36,204,('Bar sırtta, ayaklar omuz genişliğinde',yan((166,228),(170,184),(164,140),(168,86),(180,60),(156,82),ar=[(230,110),(230,170)])),('Kalça geriye, topuklar yerde',yan((166,228),(200,178),(136,180),(172,122),(190,98),(160,116),ar=[(240,170),(240,110)])))
add('deadlift','Deadlift',36,204,('Bar ayak ortasında, sırt düz',yan((166,228),(188,184),(134,162),(180,112),(202,96),(182,206),(182,204),ar=[(240,180),(240,120)])),('Yeri it, kalçayı öne getirip dik dur',yan((166,228),(170,184),(164,140),(168,86),(178,60),(182,152),(182,150),ar=[(240,120),(240,180)])))
add('rdl','Romen deadlift',36,204,('Dik dur, dizler hafif bükülü',yan((166,228),(172,184),(164,140),(168,86),(178,60),(182,152),(182,150),ar=[(134,140),(104,140)])),('Kalçayı geriye it, bar bacağa yakın',yan((166,228),(172,182),(134,144),(190,112),(214,104),(186,180),(186,178),ar=[(104,140),(134,140)])))
# yardımcılar
def krow(el,hand,ar): return G(232)+bench(190,232,70,176)+L([(282,40),(282,232)],KIT,7)+L([(282,150),hand],EQ,2.5)+L([(240,162),(246,214)],KIT,7)+L([(118,176),(180,160),(236,186)])+L([(120,176),(122,112)],INK,13)+H(128,84)+L([(122,114),el,hand])+L([(hand[0],hand[1]-9),(hand[0],hand[1]+9)],EQ,6)+arr(ar)
add('kablorow','Kablo row',62,178,('Kollar uzun, göğüs dik',krow((166,130),(212,144),[(214,112),(166,112)])),('Dirsekleri geriye, tutacağı karna çek',krow((88,142),(140,150),[(166,112),(214,112)])))
add('lateral','Lateral raise',34,204,('Kollar yanda, dirsek hafif bükülü',G(232)+on((32,114),(38,146))+db(132,150)+db(208,150)+arr([(262,140),(274,100)])),('Omuz hizasına kadar yana kaldır',G(232)+on((54,86),(86,80))+db(80,80)+db(260,80)+arr([(280,106),(262,140)])))
def curl(hand,ar): return G(232)+L([(88,92),(150,196),(206,196)],KIT,8)+L([(150,196),(150,232)],KIT,5)+H(102,76)+L([(114,102),(158,178)],INK,13)+L([(158,180),(212,182),(216,228),(230,228)])+L([(118,108),(122,150)],SURF,14)+L([(118,108),(122,150),hand])+db(*hand)+arr(ar)
add('inclinecurl','Incline dambıl curl',54,186,('Sırt sehpada, kollar aşağıda',curl((126,190),[(176,164),(190,130)])),('Dirsek yerinde, dambılı kaldır',curl((162,122),[(196,126),(184,160)])))
def oht(hand,ar): return G(232)+L([(66,20),(66,232)],KIT,7)+L([(66,206),hand],EQ,2.5)+L([(180,144),(150,188),(128,226)],FAR)+L([(180,144),(204,184),(200,228),(214,228)])+L([(186,88),(180,144)],INK,14)+H(196,62)+L([(186,88),(214,46),hand])+L([(hand[0]-6,hand[1]-6),(hand[0]+6,hand[1]+6)],EQ,6)+arr(ar)
add('basustu','Baş üstü kablo triceps',4,234,('Dirsekler yukarıda, eller ensede',oht((166,66),[(150,44),(196,18)])),('Üst kolu oynatmadan kolu aç',oht((252,16),[(230,14),(186,30)])))
def pal(h,ar): return L([(52,90),(52,130)],KIT,16)+L([(58,110),(170,h)],EQ,2.5)+L([(140,166),(200,166)],INK,20)+L([(140,164),(170-(h-60)*.32,(h+176)/2),(168,h)])+L([(200,164),(170+(h-60)*.32,(h+176)/2),(172,h)])+f'<circle cx="170" cy="168" r="15" fill="{INK}" stroke="{SURF}" stroke-width="3"/>'+arr(ar)
add('pallof','Pallof press, üstten bakış',46,144,('Kablo yanda, eller göğüste',pal(136,[(216,126),(216,84)])),('Kolları öne uzat, gövde dönmesin',pal(74,[(216,84),(216,126)])))
add('birddog','Bird dog',64,116,('Eller omuz, dizler kalça altında',quad((154,106),(92,98))),('Zıt kol ve bacağı uzat, bel düz',G(172)+L([(114,106),(114,166)],FAR)+L([(194,106),(194,164),(242,167)],FAR)+C('M112 106L196 106')+H(94,92,12)+L([(112,106),(52,92)])+L([(196,106),(286,94)])))
def kc(s,head,hand,q,ar): return G(232)+L([(286,232),(286,30),(222,30)],KIT,7)+L([(222,30),hand],EQ,2.5)+L([(146,174),(172,224),(112,226)])+C(f'M146 174Q{q[0]} {q[1]} {s[0]} {s[1]}')+H(*head)+L([s,(s[0]+26,s[1]+14),hand],INK,8)+arr(ar)
add('kablocrunch','Kablo crunch',20,218,('Diz çök, ip başın iki yanında',kc((172,112),(188,88),(204,92),(158,140),[(236,110),(236,160)])),('Kaburgayı kalçaya doğru yuvarla',kc((200,152),(212,178),(222,158),(160,118),[(248,156),(248,108)])))
def plk(h,knee,a=''): return G(172)+H(95,102)+L([(116,120),(120,164),(92,166)])+L([(116,120),h],INK,13)+L([h,knee,(276,154),(278,168)])+a
add('plank','Plank',64,116,('Dirsek ve ayak ucunda yerleş, kalça yerde',G(172)+H(97,124)+L([(118,140),(120,164),(92,166)])+L([(118,140),(192,162)],INK,13)+L([(192,162),(236,164),(276,162),(280,168)])+arr([(196,138),(196,108)])),('Baştan topuğa düz çizgide bekle',plk((192,134),(234,146))))
json.dump(P,open(os.path.join(os.path.dirname(__file__),'..','cizimler.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(len(P),'çizim')
