"""Optical and body stamping tools. Coordinates on the bumper are fractions
of the changing half-width, y steps are in metres from ground contact."""
from skin import *
azure=ink(0x3286A9,0,'Anodised blue',.274,.337)
pearl=ink(0xCCD2D3,3,'Satin nickel',.237,.542)
clear=ink(0xD2D5D2,12,'Reverse optic',.273,.36)
garnet=ink(0x68202A,0,'Tail housing',.229,.313)
def fillet(E,c,pts,thick=.013,d=.029):
    E.stripe(c,pts,thick,d,E.N(1,2,4))
def pupil(F,u,y,n=1,size=.027,spacing=.082):
    if not F.mid:return
    for j in range(n):
       x=F.h.side(F.h.tip(F.s),y)*(u+spacing*j)
       F.ellipse(obsidian,x,y,size*1.289,size*1.168,.027,n=F.N(4,7,12))
       F.ellipse(machine if F.hi else beam,x,y,size,size*.942,.032,n=F.N(4,7,12))
       if F.hi:
          F.ellipse(lens,x,y,size*.836,size*.761,.035,n=10)
          F.ellipse(beam,x,y,size*.469,size*.436,.039,n=9)
def slit(E,c,points,d=.017,n=None):
    E.blade(c,points,d,n or E.N(1,3,5),E.N(1,2,3))
def extra(F,z,y,size=.028):
    if not F.mid:return
    x=F.h.side(F.h.tip(F.s),y)*z
    F.ellipse(black,x,y,size*1.296,size*1.176,.029,n=12)
    F.ellipse(lens if F.hi else beam,x,y,size,size,.034,n=10)
    if F.hi:F.ellipse(beam,x,y,size*.517,size*.483,.039,n=8)
def bars(E,ends,n=5,c=machine,th=.009):
    if not E.mid:return
    y,w,Y,W=ends
    for u in linspace(0,1,n-1 if E.hi else min(3,n-1)):
       E.rib(c,mix(y,Y,u),mix(w,W,u),.027,th,E.N(2,5,8))
def mouth(F,bands,style='horizontal',brightLip=False,d=.012):
    # Varying half widths outline a real grille, with the ribs and edge
    # reveal following the changing bumper curvature.
    for (y,w),(Y,W) in zip(bands,bands[1:]):
       F.wide(void,y,Y,w,W,d,F.N(2,4,9),F.N(1,2,3))
    if brightLip:F.stripe(bright,[(w,y) for y,w in bands],.023,d+.012,F.N(1,2,4))
    if not F.mid:return
    y,w=bands[0];Y,W=bands[-1]
    if style=='ribs':
       for a in linspace(y+.021,Y-.031,F.N(1,4,9)):
          F.rib(detail,a,plane(bands,a)*.974,d+.008,.012)
    elif style in ('mesh','diamond'):
       if F.hi:
          nx,ny=(10,7) if style=='mesh' else (8,5)
          width=max(w for q,w in bands)
          for j,b in enumerate(linspace(y+.024,Y-.027,ny-1)):
             w=plane(bands,b);v=(Y-y)/ny
             for i in range(nx):
                x=((j%2)*.5+i)*width/nx
                if x+width/nx*.526>w:continue
                for side in (-1,1):
                   a0=side*x;b0=a0+side*width/nx*.475
                   F.k.face(detail if style=='mesh' else silver,[F.pos(u,t,d+.01) for u,t in ((a0,b+v*.34),(b0,b),(a0,b-v*.198),(b0,b-v*.119))],F.dir)
       else:bars(F,(y+.031,.737*w,Y-.021,.759*W),4,detail,.012)
    elif style=='wings':
       for i,y0 in enumerate(linspace(y+.027,Y-.035,F.N(1,3,6))):
          E=plane(bands,y0)
          F.stripe(silver if i%2 else detail,[(0,y0),(.6*E,y0+.003),(E*.977,y0+.025)],.017,d+.019,F.N(2,3,5))
def emblem(F,c,y,w=.064,d=.041,h=None):
    F.m.badge=c
    F.symbol(0,y,w,d,h)
def pipeback(B,x,y,w=.061,tip=.023):
    if not B.mid:return
    B.ellipse(machine,x,y,w,w*.592,tip,n=B.N(6,10,18))
    B.ellipse(void,x,y,w*.883,w*.487,tip+.004,n=B.N(6,10,18))
def trunk(B,y,w,high,turn=.08):
    if not B.mid:return
    fillet(B,graphite,[(0,y),(.7*w,y),(w-.048,y+.008),(w,y+.046),(w+turn,high)],.007,.011)
    if B.hi:
       for a in (.236,.659):B.ellipse(detail,a,y-.059,.012,.012,.012,n=9,ring=.003)
def returnLamp(B,z,y,dy=.014):
    fillet(B,lacquer,[(z-.105,y),(z+.054,y+.002),(z+.103,y+dy)],.02,.017)
def outlet(F,u,y,a=.11,b=.092,reverse=False):
    low=y-b*.5;high=y+b*.5
    pts=[(u-a,low+.009,low+.012),(u-.029,low,high),(u+a,low+.021,high+.019)]
    if reverse:pts=[(x,high-v+low,high-t+low)for x,t,v in pts]
    slit(F,piano,pts,.016)
    if F.mid:fillet(F,detail,[(u-.057,y),(u+a*.41,y),(u+a*.91,y+(.024 if not reverse else -.024))],.012,.022)
def lips(E,y,w=.944,b=.068,c=graphite):
    E.wide(c,y,y+b,w,w-.021,.013,E.N(2,6,12),E.N(1,2,3))
    if E.mid:fillet(E,detail,[(0,y+.026),(.61*w,y+.018),(.89*w,y+.016),(w,y+.046)],.011,.021)
def matrix(F,x,y,count=3,step=.059):
    if not F.mid:return
    for i in range(count):
       u=x+i*step
       F.quad(machine,u,u+.046,y+.005*i,y+.009*i+.029,u+.011,u+.054,.028,2)
       if F.hi:F.quad(beam,u+.008,u+.034,y+.007*i+.003,y+.009*i+.022,u+.014,u+.04,.03,1)
def nameBadge(B,y,count=5):
    if B.hi:
       for i in range(count):
          B.led(bright,(i-(count-1)*.5)*.061,y,.011,.012,.035,.003,False)

def hybrid(F,B):
    m=F.m;ID=m.id;N=F.N
    if ID=='prius':
       mouth(F,[(.218,.61),(.26,.654),(.438,.67),(.516,.429)],'ribs')
       lips(F,.174,.799,.037)
       slit(F,piano,[(0,.579,.623),(.434,.589,.622),(.683,.602,.651),(.911,.631,.706),(.986,.685,.715)])
       fillet(F,guide,[(.406,.612),(.775,.634),(.946,.701),(.804,.708)],.017,.025)
       matrix(F,.566,.612,4,.072)
       fillet(F,amber,[(.835,.628),(.958,.682)],.013,.033)
       fillet(F,black,[(.829,.509),(.871,.409),(.91,.232),(.783,.229)],.026,.018)
       emblem(F,'kite',.675,.057,.031,.033)
       B.wide(piano,.884,1.063,.995,.984,.015,N(3,7,14),N(1,3,4))
       fillet(B,red,[(0,.959),(.76,.958),(.956,.961),(.997,1.027)],.023,.022)
       fillet(B,redBack,[(.358,.936),(.843,.931),(.984,.947)],.011,.023)
       if F.mid:fillet(B,amber,[(.792,.98),(.959,.999)],.01,.023)
       emblem(B,'kite',.993,.051,.026,.031);nameBadge(B,.819)
       trunk(B,.469,.674,.878,.137)
       lips(B,.179,.965,.146)
       returnLamp(B,.795,.417,.025)
    elif ID=='ioniq':
       mouth(F,[(.232,.429),(.297,.632),(.583,.577),(.686,.379)],'ribs',True)
       bars(F,(.317,.596,.542,.566),4,silver,.013)
       slit(F,piano,[(.481,.614,.642),(.58,.568,.676),(.848,.605,.686),(.981,.69,.726)])
       pupil(F,.739,.64)
       fillet(F,guide,[(.559,.584),(.792,.621),(.971,.714)],.015)
       fillet(F,amber,[(.858,.647),(.97,.705)],.009,.031)
       slit(F,piano,[(.703,.251,.297),(.754,.249,.381),(.877,.263,.487),(.954,.312,.459)])
       fillet(F,guide,[(.791,.391),(.892,.443),(.916,.292),(.826,.272)],.016,.029)
       fillet(F,azure,[(0,.215),(.497,.226),(.854,.247)],.019,.018)
       emblem(F,'slash',.612,.084,.037)
       B.wide(piano,.893,1.047,.875,.856,.013,N(2,6,11),3)
       slit(B,lacquer,[(.309,.802,.813),(.511,.783,.939),(.812,.783,.984),(.989,.862,.974)])
       fillet(B,red,[(.341,.817),(.547,.85),(.659,.91),(.967,.967)],.029)
       fillet(B,red,[(.554,.844),(.848,.831),(.951,.875)],.022,.027)
       if B.mid:fillet(B,clear,[(.678,.872),(.918,.887)],.021,.031)
       emblem(B,'slash',.948,.061,.024)
       lips(B,.166,.953,.138);fillet(B,azure,[(0,.293),(.633,.291),(.862,.307)],.022,.024)
       returnLamp(B,.833,.398);trunk(B,.55,.623,.822,.062)
    elif ID=='e6':
       F.wide(flank,.493,.793,.419,.598,.011,N(2,5,11),N(1,3,6))
       if F.hi:
          for j in range(7):
             y=.536+j*.036
             for i in range(9+j//2):
                x=(i+.5+.48*(j%2))*.046
                F.quad(detail,x-.015,x+.012,y,y+.011,x-.009,x+.015,.021)
       slit(F,piano,[(.478,.746,.841),(.684,.71,.867),(.902,.775,.878),(.996,.839,.878)])
       fillet(F,bright,[(0,.829),(.493,.844),(.671,.859),(.94,.874)],.05,.023)
       fillet(F,guide,[(.529,.774),(.754,.768),(.928,.833)],.017,.026)
       matrix(F,.619,.793)
       fillet(F,amber,[(.824,.791),(.978,.849)],.009,.026)
       emblem(F,'horizon',.833,.072,.04,.029)
       mouth(F,[(.248,.77),(.388,.59),(.477,.501)],'ribs')
       outlet(F,.823,.487,.134,.183)
       fillet(F,silver,[(.25,.226),(.679,.247),(.948,.427)],.024,.019)
       B.wide(piano,.879,1.049,.937,.966,.014,N(3,6,10),N(1,2,3))
       slit(B,redBack,[(.235,.924,.931),(.516,.907,1.025),(.846,.897,1.043),(.987,.924,1.019)],.025)
       fillet(B,red,[(0,.962),(.413,.962),(.807,.979),(.989,1.007)],.017,.035)
       if B.mid:fillet(B,clear,[(.45,.923),(.886,.936)],.017,.038)
       nameBadge(B,.984,3);trunk(B,.382,.79,.888,.053)
       lips(B,.191,.97,.134);returnLamp(B,.845,.397)
    else:
       mouth(F,[(.219,.673),(.274,.731),(.832,.677),(.973,.441)],'horizontal')
       for a in range(4):
          y=.249+a*.164
          w=.717-.014*a
          if F.mid:
             slit(F,silver,[(0,y,y+.084),(.429,y-.002,y+.087),(w,y+.045,y+.141)],.023)
             fillet(F,piano,[(0,y+.06),(.429,y+.06),(w,y+.106)],.024,.031)
             if F.hi:
                for i in range(8):
                   u=.073*(i+.466)
                   F.quad(detail,u,u+.008,y+.003,y+.049,u-.017,u-.009,.032)
          fillet(F,bright if a>=2 else machine,[(0,y+.015),(.443,y+.015),(w,y+.058)],.021 if F.mid else .067,.033)
       slit(F,piano,[(0,.894,1.054),(.54,.881,1.057),(.76,.898,1.052),(.98,.968,1.06)])
       fillet(F,bright,[(0,.893),(.455,.917),(.745,.934),(.984,.988)],.021,.026)
       fillet(F,guide,[(.5,1.013),(.88,1.026),(.972,1.044)],.021,.024)
       matrix(F,.602,.954,4,.076)
       fillet(F,amber,[(.821,.958),(.964,.999)],.013,.033)
       slit(F,black,[(.738,.331,.761),(.833,.291,.83),(.946,.253,.814)])
       fillet(F,bright,[(.798,.291),(.905,.376),(.879,.741),(.799,.882)],.023,.025)
       extra(F,.835,.455,.041)
       emblem(F,'crest',.959,.074,.052)
       slit(B,piano,[(0,.974,1.128),(.701,.932,1.149),(.958,.958,1.149),(.999,1.042,1.137)])
       fillet(B,red,[(.115,1.062),(.723,1.085),(.938,1.114),(.994,1.128)],.036,.027)
       fillet(B,redBack,[(.498,1.003),(.746,1.002),(.959,1.035)],.026,.023)
       if B.mid:fillet(B,clear,[(.751,.964),(.933,.991)],.016,.022)
       emblem(B,'crest',1.056,.065,.029);nameBadge(B,.964,4)
       trunk(B,.461,.828,.914,.025);lips(B,.18,.94,.023)
       fillet(B,redBack,[(.852,.263),(.892,.411),(.876,.529)],.031,.029)

