from jewel_common import *
# Time of flight from the weir. The game uses the same ballistic profile
# and evolves smaller features with time measured at the lip.
def flight(y):return (sqrt(.754**2+19.62*(weir-y))-.754)/9.81
def streamRadius(y):
    t=flight(y)
    return 5.448-1.714*t+.083*t*t+.091*(t/flight(low))**17
def turned_profile(kit,origin,profile,segments):
    for i,(a,b,c) in enumerate(profile):
        u,v,_=profile[(i+1)%len(profile)]
        def band(s,t):
            radius=mix(a,u,t)
            return radius*cos(tau*s),origin+mix(b,v,t),radius*sin(tau*s)
        kit.patch(c,segments,1,band,False)

def vortex():
    # Direct sky radiance through the weir is scattered by the water
    # mist. Its boundary stays above the lip and has no collision.
    opening=Kit('Aperture / skylight scattering',348,False)
    for i in range(84):
        a=tau*i/84;b=tau*(i+1)/84
        opening.polygon(spray,(0,weir+.091,0),
            (5.55*cos(a),weir+.091,5.55*sin(a)),(5.55*cos(b),weir+.091,5.55*sin(b)))
    # Roll the spillway into the descending steel frame of the dome.
    # The water starts inside the throat, above the recessed luminaires.
    spillway=Kit('Jewel / Rain Vortex spillway',380,False)
    turned_profile(spillway,weir,[

        (5.974,.361,seal),(5.937,.102,clad),(5.882,-.042,anodised),
        (5.835,-.079,stainless),(5.754,-.099,seal),(5.625,-.102,silicone),
        (5.541,-.066,polished),(5.453,.015,stainless),(5.427,.123,polished),
        (5.469,.168,seal),(5.623,.187,stainless),
    ],144)
    rim(spillway,silicone,5.697,weir-.094,.063,.036,144)
    rim(light,led,5.69,weir-.105,.018,.019,144)
    for k in range(24):
        a=(k+.5)*tau/24
        x,z=polar(a,5.628,5.628)
        cyl(spillway,charcoal,x,z,.06,weir-.148,weir-.078,8)
        cyl(light,led,x,z,.037,weir-.157,weir-.14,8)
        q,t=polar(a,5.926,5.926)
        spillway.rod(anodised,(x,weir-.107,z),(q,weir+.114,t),.023,.016,4)

    def flow(u,v):
        t=flight(low)*v
        y=max(low,weir-.754*t-4.905*t*t)
        a=tau*u
        r=streamRadius(y)+v*(.068*sin(19*a+v*9)+.081*sin(53*a-v*4))
        return r*cos(a),y,r*sin(a)
    stream.patch(spray,162,63,flow)
    # A ring of still dark water encircles the unimpeded falling column.
    Y=lobby+.262
    rim(stone,plinth,10.571,lobby+.127,.52,.326,96)
    rim(liningKit,stainless,10.34,Y-.071,.124,.151,96)
    opening=7.205
    rim(stone,lining,8.784,lobby+.049,3.11,.081,96)
    rim(lips,precast,opening,lobby+.056,.225,.211,120)
    rim(light,glow,opening+.031,Y-.112,.031,.017,120)
    # Rings of sawn stone and stainless steel inserts follow the radius
    # of the guardrail around the public side of the reflecting pool.
    paving=surface('Graphite terrazzo',0x686561,26,.296,.113)
    for k in range(108):
        a=tau*k/108;b=tau*(k+1)/108
        def ledge(t,r,h):return (r*cos(t),lobby+h,r*sin(t))
        for r1,r2,c in [(10.741,11.333,paving),(11.333,11.451,stainless),(11.451,11.716,clayB),(11.716,12.462,paving),(12.462,12.571,rings)]:
            liningKit.polygon(c,ledge(a,r1,.021),ledge(b,r1,.021),ledge(b,r2,.021),ledge(a,r2,.021))
        fine.rod(silicone,ledge(a,10.761,.027),ledge(a,12.46,.027),.014)
    mirror.patch(pool,144,24,lambda u,v:((opening+.17+2.97*v)*cos(u*tau),Y,(opening+.17+2.97*v)*sin(u*tau)))
    # Bonded acrylic panels flare toward the overflow. The gallery
    # sees mostly water, with a shallow shoe at the base of the sleeve.
    def sleeve(u,v):
        r=5.109+2.096*(max(0.,v-.367)/.633)**3.28
        return r*cos(u*tau),mix(low+.121,Y,v),r*sin(u*tau)
    basinGlass.patch(acrylic,144,28,sleeve)
    # Secondary thin film on the inside of the 70 mm acrylic, connected
    # to the lip by a curved, continuous meniscus.
    def drip(u,v):
        t=(1-v)*pi/2
        r=opening+.17-.253*cos(t)
        return r*cos(u*tau),Y-.166+.166*sin(t),r*sin(u*tau)
    mirror.patch(pool,144,8,drip)
    # The return sleeve sits against a slim gasket on a draining
    # stone sill. Chamfer the sill and recess the fixings into its face.
    drain=Kit('Jewel / Rain Vortex drain sill',118,False)
    turned_profile(drain,low,[
        (5.289,.008,plinth), (5.289,.026,plinth), (5.241,.079,polished),
        (5.193,.115,stainless), (5.143,.139,silicone), (5.086,.128,lining),
        (5.085,.04,lining),
    ],144)
    rim(liningKit,stainless,5.178,low+.107,.014,.015,144)
    cyl(stone,lining,0,0,5.19,low-.36,low+.064,80)
    mirror.patch(pool,89,9,lambda u,v:(5.18*v*cos(u*tau),low+.247,5.18*v*sin(u*tau)))
    # The B2 promenade is uninterrupted stone up to the shallow shoe.
    # Keep only recessed fittings outside the upper pool railing.
    for k in range(44):
        a=tau*k/44
        x,z=polar(a,10.958,10.958)
        r=.078 if k%3 else .092
        cyl(fine,steel,x,z,r,lobby+.002,lobby+.006,12)
        cyl(light,glow,x,z,r*.683,lobby+.006,lobby+.009,12)
