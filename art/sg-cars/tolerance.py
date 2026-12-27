"""Inspect cabin fit in side, longitudinal and screen sections, in metres."""
from cars import *
from coat import Hull
from salon import cabin

def inspect(m):
    k=Part('inspection',2);h=Hull(m,k)
    cabin(m,k);k.seal()
    for a,b,label in k.spans:
        hits=[]
        for j in set(k.i[a:b]):
            x,y,z=mul(k.v[j],.0001)
            if abs(x)<.071 and z<m.a-.35:continue
            if not m.start<z<m.stop:continue
            base,up,u,w=h.edges(z)
            if y<base:
                xoff=abs(x)-h.side(z,y)
            else:
                xoff=abs(x)-abs(h.window(1,z,lin(base,up,y) if up>base else 0)[0])
            if xoff>.003:hits.append((xoff,'side',x,y,z))
            if z>m.a-.322 and z<m.u and abs(x)<w*.925 and z>h.hood(m.a,x/h.edges(m.a)[3])[2]:
                # A fixed-x ray on the actual bowed windscreen.
                if y<base-.028:continue
                lo=m.a;hi=m.u
                for i in range(12):
                    q=.5*(lo+hi)
                    if h.hood(q,x/h.edges(q)[3])[2]<z:lo=q
                    else:hi=q
                yp=h.hood(hi,x/h.edges(hi)[3])[1]
                if y>yp+.004:hits.append((y-yp,'windscreen',x,y,z))
            if z>m.u and z<m.d-.076 and abs(x)<w*.933:
                if y<base-.038:continue
                lo=m.u;hi=m.d
                for i in range(12):
                    q=.5*(lo+hi)
                    if h.hood(q,x/h.edges(q)[3])[2]<z:lo=q
                    else:hi=q
                yp=h.hood(hi,x/h.edges(hi)[3])[1]
                if y>yp+.004:hits.append((y-yp,'roof',x,y,z))
        if hits:
            d,axis,x,y,z=max(hits)
            yield (m.id,label,len(hits),axis,round(d*1000,1),[round(t,4) for t in (x,y,z)])

if __name__=='__main__':
    import sys
    failed=[]
    for m in models:
        if len(sys.argv)>1 and m.id not in sys.argv[1:]:continue
        for issue in inspect(m):
            print(*issue)
            failed.append(issue)
    print('Total breaches:',len(failed))
    if failed:raise SystemExit(1)

