"""Third-storey pool court. Pool from OSM way 97667281. The surrounding
pavilion and furniture are reconstructed from the hotel's published views.
One source of geometry for the interactive, and an editable Cycles study.
"""
from raffles_palm import *
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[4]/'art/sg-flora'))
import trees
deck=11.102
water=deck-.134
teakDeck='a8825d3';creamCanvas='efe8d416'
def canopy(e,x,z,b,h,r):
 # Pleated fabric, hardwood pole, knuckle and metal finial.
 q=e.sub(x,b,.248*sin(7.532*x+b))
 q.use(1,'Terrace • parasols')
 q.lathe(teak,0,0,[(z,.072),(z+h+.541,.039)],12)
 q.lathe(ebony,0,0,[(z,.268),(z+.057,.29),(z+.129,.087)],12)
 q.lathe(ball,0,0,[(z+h+.476,.085),(z+h+.546,.099),(z+h+.728,.021)],10)
 q.lathe(mahogany,0,0,[(z+h-.232,.087),(z+h-.164,.124),(z+h,.051)],12)
 for i in range(8):
    def tip(j,s):
        a=(i+j)*pi/4
        t=r*s*(1-.053*sin(pi*j))
        return (t*cos(a),t*sin(a),z+h+.56*(1-s)-.069*sin(pi*j)*s*s)
    q.use(1,'Terrace • canvas')
    for k in range(6):
       p=k/6;s=(k+1)/6
       for t,u in [(0,.13),(.13,.69),(.69,1.)]:
          face=[tip(p,t),tip(s,t),tip(s,u),tip(p,u)]
          if t==0:face=face[1:]
          q.face(creamCanvas,face)
          q.face('c2b79a16',face[::-1])
       a,b0=tip(p,1),tip(s,1)
       face=[a,b0,(b0[0],b0[1],b0[2]-.124),(a[0],a[1],a[2]-.124)]
       q.face(creamCanvas,face);q.face('c2b79a16',face[::-1])
    q.use(2,'Terrace • ribs')
    q.rod(teak,(0,0,z+h-.197),tip(.00,.53),.024,6)
    q.rod('fbf9f216',tip(.00,0),tip(.00,1),.017,6)
def daybed(q,s,fold):
 y=deck
 wicker='302a253';strap='4739313'
 q.use(1,'Sunbeds • dark rattan')
 for i in [-1,1]:
    for j in [-1,1]:
       q.rod(wicker,(i*.769,j*.314,y+.031),(i*.716,j*.314,y+.352),.026,8)
       q.lathe(ball,i*.769,j*.314,[(y+.018,.029),(y+.078,.027)],8)
    q.box(wicker,0,y+.301,i*.328,2.014,.113,.063,.027)
    q.box(wicker,i*.86,y+.281,0,.093,.087,.661)
    arm=[(s*x,.334*i,y+z) for x,z in [(-.273,.293),(-.225,.451),(-.109,.517),(.426,.565),(.508,.523),(.583,.348)]]
    route(q,wicker,arm,.023,8)
    for j in range(19):
       x=-.171+j*.0386
       q.rod(strap,(s*x,.333*i,y+.337),(s*x,.334*i,y+.523+x*.087),.008,5)
 q.box(wicker,-.124*s,y+.296,0,1.76,.093,.632)
 q.box('d0c5ae16',-.342*s,y+.391,0,1.322,.107,.61,.033)
 q.use(2,'Woven seat')
 for j in range(2):
    for i in [-1,1]:
       q.rod(strap,(-.997,.358*i,y+.285+j*.039),(.978,.358*i,y+.285+j*.039),.009,6)
 for i in [-1,1]:
    q.rod(wicker,(s*.292,i*.302,y+.356),(s*.953,i*.306,y+.975),.034,7)
 poly(q,'d3c6ad16',0,0,.596,[(.342*s,y+.371),(.986*s,y+.972),(.916*s,y+1.061),(.269*s,y+.451)][::s])
 if fold:
    # A towel follows the hinge of the lounger. Allow the two free edges
    # to take a little weight. Woven stripes lie along the short ends.
    drape=[(-1.027,.341),(-1.032,.407),(-.995,.457),(-.582,.469),(-.23,.457),(.252,.472),(.396,.597),(.79,.985),(.883,1.069),(.931,1.069),(1.,.996),(1.023,.876)]
    for j in range(10):
       def knot(a,k):
          x,h=drape[a]
          return (s*(x+.009*cos(4.117*k+.231*a)),(k-5)*.0586,y+h+.009*cos(k*1.325-a*.307)-.0083*max(abs(k-5)-3,0))
       for i in range(len(drape)-1):
          face=[knot(i,j),knot(i,j+1),knot(i+1,j+1),knot(i+1,j)]
          q.face('dcc7ad16' if j not in (1,8) else 'e3d2bf16',face[::s])
 else:
    q.rod('f9f1de16',(-s*.742,-.246,y+.531),(-s*.742,.25,y+.531),.073,12)
def drum(q,x,b):
 # Alternating black and limestone inlay on the side tables.
 q.use(2,'Terrace • striped stools')
 for j in range(26):
    def p(k,r,z):return (x+r*cos(k*tau/26),b+r*sin(k*tau/26),deck+z)
    trace=[(.196,.025),(.223,.057),(.261,.26),(.229,.462),(.206,.509),(.023,.512)]
    for a,d in zip(trace[:-1],trace[1:]):
       q.face('25212415' if j%2==0 else 'eee6d615',[p(j,*a),p(j,*d),p(j+1,*d),p(j+1,*a)])
 q.lathe('e5dec715',x,b,[(deck+.504,.192),(deck+.517,.2)],26)
def trellis(e,x,b,w,s):
 # Individual forward-facing sprays and a few projecting strands break
 # the continuous foliage right down to the white coping.
 rng=random.Random(int((x*7+b)*865))
 e.use(1,'Pool • green screens')
 e.box('33421e17',x,deck+.942,b,.423,1.832,w,.121)
 e.use(2,'Pool • jasmine sprays')
 for i in range(int(w*70)):
    v=b+rng.uniform(-w*.5,w*.5)
    y=deck+rng.uniform(.069,1.803)
    core=x-s*rng.uniform(.129,.259)
    j=i*3.341;size=rng.uniform(.79,1.381)
    ticket=rng.choice(['4f703119','49632419','304a2019','54672c19','61793319','435c2319','25391b19'])
    for k in range(5):
       t=j+k*2.37
       q=sin(t);r=cos(t)
       a=core-s*.092*size
       h=y+.104*q*size
       o=v+.109*r*size
       p0=(core,v,y);p1=(a,o,h);p2=(a-s*.035*size,o+.048*q*size,h-.047*r*size)
       p3=(a+s*.029*size,o-.053*q*size,h+.048*r*size)
       p4=(a-s*.082*size,o+.074*r*size,h+.061*q*size-.018)
       e.face(ticket,[p0,p2,p4,p3][::s])
    if i%4==1:e.rod('4d52303',(core,v,y),(a,o,h),.011,4)
def planter(e,x,b,r,tall=True):
 e.use(1,'Pool • earthenware pots')
 z=deck
 e.lathe('7261548',x,b,[(z,.603*r),(z+.05*r,.702*r),(z+1.52*r,.991*r),(z+1.57*r,1.005*r),(z+1.65*r,.957*r)],18)
 e.lathe('3d32268',x,b,[(z+1.606*r,r*.936),(z+1.669*r,r*.945)],16)
 if tall:
    e.rod('654e383',(x,b,z+1.562*r),(x+.239*r,b,z+3.268*r),.079,10,.046)
    for a in range(5):
       e.rod('69583d3',(x+.073,b,z+2.63*r),(x+.611*r*cos(a*2.51),b+.83*r*sin(a*2.51),z+3.77*r),.04,6,.017)
 else:
    from raffles_planters import grow
    grow(e,x,b,z,r)
def steps(e,x,b,s):
    e.use(2,'Stainless rails')
    for k in [-1,1]:
       pts=[(x+s*.286,b+.329*k,deck+.033)]
       for a in range(14):
          t=pi*a/13
          pts.append((x+.297*s*cos(t),b+.329*k,deck+.416+.296*sin(t)))
       pts.append((x-.302*s,b+.329*k,deck-1.016))
       route(e,'cdd0c82',pts,.027,10)
       e.lathe('c1c5c42',x+s*.286,b+.329*k,[(deck+.017,.079),(deck+.055,.052)],14)
    for i in range(4):e.box('a2a5982',x-s*.234,deck-.257*i-.118,b,.145,.037,.672)
def elevator(q,y):
    e=q.use(0,'Terrace • panelled lift')
    e.box(ebony,0,y+1.561,0,2.629,3.121,.442)
    e.box(teak,0,y+3.127,.064,2.871,.229,.677,.054)
    for i in [-1,1]:
       e.box('86704c2',i*.512,y+1.392,.244,.995,2.713,.102)
       e.box(ball,i*.516,y+1.427,.312,.851,2.439,.051,.045)
       e.box('9f80552',i*.516,y+1.433,.341,.747,2.326,.029,.021)
       e.box(mahogany,i*1.131,y+1.466,.265,.163,2.968,.159)
       e.box(ball,i*1.254,y+1.352,.271,.174,.351,.135)
       e.rod(warm,(i*1.26,.326,y+1.339),(i*1.26,.359,y+1.339),.052,12)
    e.use(2,'Terrace • plaque')
    e.label(ball,'POOL   &   TERRACE',0,y+2.896,.257,1.783,.116,.023,1.195,serif())
def poolTerrace(f):
    e=f.sub(-.427,-85.795,-.014)
    e.use(0,'Terrace • inset tank')
    waterTile='407e918'
    e.box(waterTile,0,deck-1.516,0,8.241,.258,20.217)
    for s in [-1,1]:
       e.box(waterTile,4.074*s,deck-.745,0,.131,1.447,20.127)
       e.box(waterTile,0,deck-.745,9.983*s,8.283,1.447,.136)
       e.box('d1cab58',s*7.581,deck-.233,0,7.081,.466,19.941)
       e.box('d1cab58',0,deck-.233,s*13.719,22.256,.466,7.556)
       e.box('ede4d48',s*4.181,deck,0,.351,.043,20.527)
       e.box('ede4d48',0,deck,s*10.084,8.479,.043,.333)
       e.use(1,'Terrace • drainage and tile borders')
       for k in range(3):
          e.box('7169578',s*(4.381+.052*k),deck+.003,0,.028,.013,20.476)
          e.box('7169578',0,deck+.003,s*(10.287+.052*k),8.97,.016,.028)
       for j,b in enumerate([-10.977,-7.34,-5.353,-3.44,-1.557,1.279,3.387,5.533,7.454,10.856]):
          if j==0 or j==9:continue
          daybed(e.sub(6.932*s,b),s,(j+1)%3>0)
       for j,t in enumerate([-11.379,-6.353,-2.481,2.327,6.435,11.128]):
          canopy(e,s*7.717,deck+.023,t,2.256,1.639)
          if j in (1,2,3,4):drum(e,6.18*s,t)
       for j in [-1,1]:steps(e,s*4.01,j*8.348,s)
       e.use(0,'Pool • limewash')
       e.box('e8e4d8',9.246*s,deck+.993,0,.42,2.149,31.927)
       e.box(white,9.213*s,deck+2.087,0,.611,.174,32.081)
       e.box('faf4e55',9.221*s,deck+1.954,0,.482,.054,31.99)
       e.box('d2c6b08',10.309*s,deck-.126,0,1.893,.26,35.18)
       for b,w in [(0,15.339),(-12.772,4.171),(12.817,4.002)]:
          trellis(e,8.815*s,b,w,s)
       for b in [-9.327,-.124,9.114]:
          planter(e,s*7.986,b,.71)
       for b in [-10.761,10.713]:planter(e,s*3.926,b,.531,False)
       # Large honed limestone slabs and a reflective bronze lip.
       e.use(1,'Pool • coping')
       e.box('ac8c5e2',s*4.109,deck+.029,0,.182,.029,20.276)
       e.box('ac8c5e2',0,deck+.029,s*10.014,8.219,.029,.176)
       for j in range(9):
          b=j*1.133+4.23
          e.box('9285748',s*b,deck+.003,-12.451,.009,.016,4.61)
       for j in range(24):
          b=-14.6+1.201*j
          e.box('a291838',s*6.811,deck+.003,b,4.6,.012,.013)
       for j in range(5):
          e.box('a291838',s*(4.881+j*.968),deck+.003,0,.013,.012,21.841)
       # Damp towel stand and a hanging life ring.
       e.use(2,'Pool • life rings')
       for i in range(24):
          def rim(k):
             a=k*tau/24
             return (8.54*s,4.414+cos(a)*.297,deck+1.377+sin(a)*.297)
          e.rod('f0e8d816' if i%6==0 else 'ba482016',rim(i),rim(i+1),.074,9)
    e.h.live=True
    # Individually glazed mosaic. Only Cycles needs the explicit squares,
    # in-game the same grid is evaluated analytically.
    e.use(1,'Terrace • glazed pool tiles')
    rng=random.Random(595)
    palette=['327b9315','34859d15','3c819e15','2c739115','488e9715','39779715','22587e15','122d7c15','3d90a415','5aa5ac15']
    for i in range(54):
       for j in range(132):
          u=-4.011+i*8.022/54;b=-9.916+j*19.832/132
          def sq(x,z):return (u+.001+8.022/54*.981*x,b+.001+19.832/132*.981*z,deck-1.382)
          e.face(rng.choice(palette),[sq(0,0),sq(0,1),sq(1,1),sq(1,0)])
    e.use(0,'Terrace • water')
    e.face('54adba6',[(-4.011,-9.916,water),(-4.011,9.916,water),(4.011,9.916,water),(4.011,-9.916,water)])
    e.h.live=False
    # A low northern parapet looks across the lawn to the arcade.
    e.use(0,'Pool • north wall')
    e.box(white,0,deck+.564,-15.641,18.458,1.216,.439)
    e.box(ivory,0,deck+1.187,-15.64,18.675,.135,.536)
    e.box('cbbba88',0,deck+.147,-14.883,17.92,.351,1.09)
    for j in range(24):
       x=(j-11.5)*.706
       h=deck+.39+.082*sin(j*3.791)
       e.lathe('39451c17',x,-14.876,[(h-.077,.379),(h+.331,.507),(h+.463,.324)],9)
       leaves(e,x,-14.876,h+.442,.478,'47632a19',511+j)
    e.use(0,'North roof')
    e.box('e6e1d3',0,deck+.914,-19.243,23.156,1.911,6.776)
    hipped(e,0,-20.017,deck+1.879,23.797,8.764,1.897,16.227,1.628,terra)
    for j in range(-2,3):
       x=j*3.981
       e.box(white,x,deck+2.986,-17.334,.773,.969,.66)
       e.box(pearl,x,deck+3.491,-17.321,.816,.133,.733)
       e.box(white,x,deck+3.563,-17.327,.893,.074,.851)
    for s in [-1,1]:
       for k in [-1,1]:
          x=s*2.228+k*.742
          e.use(1,'Pool • rest area')
          e.box('342e2a3',x,deck+.289,-13.765,1.436,.138,.749,.043)
          e.box('cec8b716',x,deck+.438,-13.791,1.412,.217,.737,.045)
          e.box('d6cbb416',x,deck+.692,-14.078,1.412,.539,.211,.059)
          for j in [-1,1]:
             for q in [-1,1]:e.rod(ebony,(x+j*.574,-13.765+q*.286,deck+.017),(x+j*.571,-13.765+q*.187,deck+.278),.024,7)
       drum(e,s*1.017,-13.612)
    # Beach Road end. The upper bar sits between two short staircase
    # flights. The lift is recessed, off the centreline.
    end=e.sub(0,17.141,pi);H=deck+.96
    end.use(0,'Pool • cabana')
    end.box(white,0,deck+2.917,-2.847,21.612,5.884,5.761)
    end.box(white,0,deck+.451,1.847,14.778,1.014,4.573)
    for s in [-1,1]:
       x=5.164*s
       for j in range(6):
          a=5.841-.312*j
          end.box('dacfb98',x,deck+.08+.08*j,a,2.802,.16*(j+1),.313)
          end.box('e1d6bf8',x,deck+.145+.16*j,a+.153,2.819,.037,.034)
       for j in range(2):
          window(end,s*(8.017+1.263*j),.032,H+.567,.816,2.411,True,2,4,ivory,'af9c831')
       end.box(pearl,s*6.989,deck+.47,4.781,.681,1.074,2.145)
       end.box(white,s*6.977,deck+1.033,4.781,.788,.173,2.245)
       leaves(end,s*6.997,4.781,H+.622,.671,'53702d19',36+s)
    for j,x in enumerate([-6.659,-3.599,-2.291,2.291,3.599,6.659]):
       column(end,x,3.972,H,2.941,.163,white,False,'doric')
    for j,x in enumerate([-5.166,-2.953,0,2.953,5.166]):
       lantern(end,x,1.548,H+2.373,.619,False)
    balusters(end,0,4.136,H+.093,7.265,1.043,white,.374,1)
    end.box('3575681',0,H+1.551,.131,6.913,2.539,.133)
    end.box('6c58353',0,H+.594,1.414,6.973,1.176,.872)
    end.box('285c4a15',0,H+1.182,1.423,7.079,.091,1.013)
    for j in range(33):
       for t in [.39,1.924]:
          end.rod('575e4b2',(-3.388+j*.211,t,H+.313),(-3.388+j*.211,t,H+1.117),.017,6)
    for s in [-1,1]:elevator(end.sub(s*5.164,.066),H)
    end.use(0,'Pool • stepped roof')
    end.box(white,0,H+3.212,1.628,14.552,.576,6.458)
    fascia(end,0,4.699,H+3.349,14.67,True)
    end.box(white,0,deck+5.293,-3.471,22.493,1.51,8.72)
    fascia(end,0,.664,deck+5.779,22.542)
    hipped(end,0,-3.196,deck+5.955,23.192,10.794,1.814,16.024,4.207,terra)
    end.box('926e573',0,deck+7.921,-3.196,15.763,.444,4.121)
    end.box(white,0,deck+8.191,-3.196,16.261,.194,4.612)
    hipped(end,0,-3.196,deck+8.273,16.856,4.964,.926,14.312,.931,terra)
    end.use(1,'Pool • lounge')
    for j in range(-3,4):
       a=j*.938
       end.box('4339383',a,deck+.269,4.783,.928,.173,1.03,.03)
       end.box('d5c7b416',a,deck+.439,4.783,.936,.216,.911,.072)
       end.box('cdc2aa16',a,deck+.836,4.37,.916,.742,.286,.047)
       if abs(j)==3:end.box('b05a3316',a,deck+.772,4.718,.458,.46,.219,.079)
    for s in [-1,1]:drum(end,s*.586,5.844)
    elevator(f.sub(0,-34.213),step)
def gardenSeats(f):
    # Tables occupy the paved edges of the terrace, leaving the lawn
    # uninterrupted for receptions and level paths to the suites.
    for x in [23.796,55.027]:
       for i in range(2):
          e=f.sub(x,-65.814-13.671*i,.21*sin(i+x))
          canopy(e,0,.173,0,2.174,1.863)
          stemware(e,0,0,.921,.51,.17)
          for j in range(4):
             t=tau*j/4
             q=e.sub(.989*sin(t),.989*cos(t),t)
             q.use(1,'Garden chairs')
             for s in [-1,1]:
                for k in [-1,1]:q.rod(teak,(.267*s,.257*k,.173),(.232*s,.231*k,.591),.034,7)
             q.box('d1c3a316',0,.638,0,.545,.168,.53,.046)
             for j in range(5):
                q.rod(teak,((j-2)*.117,.231,.611),((j-2)*.143,.268,1.016),.023,6)
             q.rod(teak,(-.29,.272,1.007),(.29,.272,1.007),.037,7)
          e.use(2,'Water glasses')
          for i in range(3):
             t=tau*i/3
             e.lathe('c6cbbe6',.327*cos(t),.327*sin(t),[(.939,.036),(1.073,.045),(1.081,.038)],12)
def skylight(f):
    # Replace the modelling cap with a raised run of paired lanterns.
    for s in [-1,1]:
       f.use(0,'Grand Lobby • rooflights')
       f.box('b1aaa03',s*4.537,17.148,-22.991,.229,.927,19.281)
       for i in range(17):
          b=-14.173-1.107*i
          p=[(0,b,18.475),(4.551*s,b,17.445),(4.551*s,b-1.073,17.445),(0,b-1.073,18.475)]
          f.face('8b9ca16',p[::s])
          f.use(1,'Grand Lobby • skylight glazing bars')
          f.rod('e8e2d82',p[0],p[1],.071,6)
          if i==16:f.rod(chalk,p[2],p[3],.075,6)
       for x in [2.122,4.492]:
          y=18.475-x/4.551*1.03
          f.rod('ece6dc2',(x*s,-13.996,y),(x*s,-32.969,y),.061,7)
       hipped(f,10.728*s,-34.821,17.259,8.882,43.853,2.014,1.941,39.217,terra)
       for j in [-1,1]:
          q=f.sub(s*10.768,-35.374+j*8.388)
          q.use(1,'Ventilated tile stacks')
          q.box(pearl,0,19.406,0,1.481,1.326,1.271)
          hipped(q,0,0,20.087,2.036,1.862,.643,.231,.657,terra)
    f.rod('d6d8cf2',(0,-13.998,18.475),(0,-32.961,18.475),.084,8)
    for j in [0,1]:poly(f,'dedfd65',0,-14.112-18.692*j,.121,[(-4.533,17.219),(4.557,17.219),(0,18.478)])
def grounds(f):
    lush=trees.Grove(kinds=(0,1,3,20,22,23),link=False)
    group=bpy.data.collections.new('Grounds • Singapore planting')
    bpy.context.scene.collection.children.link(group)
    def plant(k,u,b,z,r,c=1):
       X,Y,H=f.p(u,b,z)
       lush.plant(k,X,H,-Y,(u*.971+b*4.412)%tau,s=r,h=r*c,collection=group)
    for s in [-1,1]:
       for b in [-9.327,-.124,9.114]:
          plant(0,s*7.986-.427-.014*b,-85.795+b+.014*s*7.986,deck+1.23,.127+.01*cos(b*s),1.363+.071*sin(b*4.331))
    plants=[(-20.999,20.632,1,.86),(22.921,10.725,0,.964),(-30.689,22.952,3,.819),(36.237,23.531,1,1.078),
       (51.887,20.136,1,1.066),(75.432,22.632,0,.981),(-28.139,-29.054,3,.727),(-38.3,-32.01,0,.677),(30.643,-30.105,3,.979),
       (47.762,-31.829,3,.867),(30.496,-5.199,0,.729),(49.094,-2.947,3,.889),(27.484,-14.648,3,.929),(49.21,-13.573,3,1.152),
       (35.415,-36.776,3,1.177),(45.768,-36.827,3,1.123),(52.764,-36.974,3,.821),(27.451,3.039,3,.934),(48.964,8.221,3,.981),
       (65.603,-72.365,3,.851),(36.214,-77.627,3,.966),(15.138,-123.338,0,.481),(-25.716,-73.117,3,.747)]
    for x,b,k,r in plants:
       plant(k,x,b,.127,r)
    for x in [23.221,56.626,-23.617]:
       for j in range(7):
          b=1.527-j*5.815
          if not -26.5<b<-19:plant(20,x,b,.813,.536,1.447)
    for side in [1,-1]:
       for i in range(17):
          plant(20,side*19.741,5.894+i*1.284,.164,.58+.077*cos(8.229*i))
       for i in range(16):
          b=4.584-i*2.601
          if abs(b+23.242)>2.785:plant(20,40+side*14.879,b,.139,.728,.856)
       for x in [10.876,28.741,36.176,49.631]:
          plant(3,47.031+side*x,-156.656+side*x*.033,.147,.882+.134*cos(x))
