"""Carry-on spinner for the standing bay. Its origin is the saloon floor."""
from jewel_common import *

shell = surface('Carry-on / burgundy polycarbonate', 0x793E3E, 50, .34, .13)
tread = surface('Carry-on / caster tyre and zipper', 0x292B30, 45, .79, .02)
tag = surface('Carry-on / manila baggage tag', 0xD9C494, 42, .79, .01)


def carry_on(kit):
    # Ring sections round the lower and upper ends and preserve the gap
    # between the two shells. A raised binding covers their centre seam.
    profiles = ((.075,.164,.099),(.097,.187,.119),(.122,.195,.125),
                (.581,.195,.125),(.607,.182,.117),(.628,.156,.099))
    def panel(u, v):
        h,w,d = spline(profiles,v)
        a = tau*u
        def shape(x):
            return (1 if x >= 0 else -1)*abs(x)**.42
        return w*shape(cos(a)), h, d*shape(sin(a))
    kit.patch(shell,24,20,panel)
    for v in (0,1):
        kit.polygon(shell,*(panel(i/24,v) for i in range(24)))
    kit.rail(tread,32,.009,lambda t: (.194*cos(tau*t),.353+.274*sin(tau*t),-.004),7)
    for ridge in range(-3,4):
        x = ridge*.043
        for side in (-1,1):
            kit.rail(shell,12,.0072,lambda t:(x,.163+.362*t,side*(.124+.006*sin(pi*t))),6)
    for x in (-.149,.149):
        for z in (-.082,.082):
            kit.box(tread,x,.069,z,.054,.053,.044)
            kit.rod(tread,(x-.021,.037,z),(x+.021,.037,z),.034,sides=12,caps=True)
            kit.rod(steel,(x-.023,.037,z),(x+.023,.037,z),.012,sides=8,caps=True)
    for x in (-.071,.071):
        kit.rod(tread,(x,.569,.075),(x,.710,.075),.014,sides=8,caps=True)
        kit.rod(stainless,(x,.675,.075),(x,.873,.075),.008,sides=8,caps=True)
    kit.rod(tread,(-.084,.879,.075),(.084,.879,.075),.015,sides=10,caps=True)
    kit.box(tag,.106,.541,.133,.052,.084,.012,p=pivot(0,0,0,.07))
    for i in range(4):
        kit.box(tread,.112,.514+.011*i,.146,.029,.0019,.002)
