"""Sculpt the tapered Crystal Mover end in the coach's local frame.

Each profile row gives height, centreline length, and lateral half-width.
The corner returns and face share the rows so their silhouettes close.
"""
from jewel_common import *

mask = surface('APM nose / satin charcoal access hatch', 0x34373E, 49, .32, .19)
rubber = surface('APM nose / laminated glass edge', 0x242A30, 45, .36, .12)
pearlMetal = surface('APM nose / silver corner returns', 0xC1C4C2, 49, .27, .48)
lightPocket = surface('APM nose / marker lamp housing', 0x182128, 45, .31, .22)
collar = surface('APM nose / cast drawbar', 0x565D5F, 49, .35, .43)

PROFILE = (
    (.373, 5.438, 1.010),
    (.622, 5.723, 1.160),
    (.965, 5.858, 1.226),
    (1.072, 5.888, 1.267),
    (1.745, 5.776, 1.261),
    (1.840, 5.742, 1.250),
    (2.915, 5.305, 1.195),
    (3.084, 5.252, 1.174),
    (3.326, 5.018, 1.108),
)


def nose(body, glass, lights, tint, sign):
    def point(profile, u, offset=0):
        y, reach, width = profile
        return sign * (reach - .342 * abs(u)**3.4 + offset), y, width * u

    def strip(kit, mat, a, b, left, right, depth=0, rows=1, columns=18):
        def at(s, t):
            u = mix(mix(*left, t), mix(*right, t), 1-s if sign > 0 else s)
            return point(blend(a, b, t), u, depth)
        kit.patch(mat, columns, rows, at)

    # Raised silver belt over the skirt. A recessed service hatch sits
    # between the two wrapped marker lamps beneath the windscreen.
    for i, (a, b) in enumerate(zip(PROFILE, PROFILE[1:])):
        if i in (3, 5, 6):
            aperture = {3:(.688,.505), 5:(.570,.720), 6:(.720,.737)}[i]
            strip(body, pearlMetal, a, b, (-1, -1), tuple(-u for u in aperture))
            strip(body, pearlMetal, a, b, aperture, (1, 1))
            mirrored = tuple(-u for u in aperture)
            if i == 3:
                strip(body, mask, a, b, mirrored, aperture, rows=8)
            elif i == 6:
                strip(body, rubber, a, b, mirrored, aperture)
            else:
                strip(glass, tint, a, b, mirrored, aperture, rows=8)
                for s in (-1, 1):
                    outer = tuple(s * (u + .026) for u in aperture)
                    inner = tuple(s * (u - .012) for u in aperture)
                    left, right = (inner, outer) if s > 0 else (outer, inner)
                    strip(body, rubber, a, b, left, right, .008, rows=8, columns=2)
        else:
            strip(body, [lightPocket, lightPocket, pearlMetal, mask,
                         pearlMetal, rubber, rubber, pearlMetal][i], a, b, (-1, -1), (1, 1))
        for side in (-1, 1):
            aa, bb = point(a, side), point(b, side)
            far_a = (4.735 * sign, a[0], min(a[2]+.105, 1.318) * side)
            far_b = (4.735 * sign, b[0], min(b[2]+.105, 1.318) * side)
            if i == len(PROFILE)-2:
                body.polygon(pearlMetal, aa, bb, far_a)
            else:
                body.polygon(pearlMetal, aa, bb, far_b, far_a)

    # Two slim optical pockets feather into the silver returns. The
    # coloured lens stays inside the light pocket on the trailing cab.
    hatch_low, hatch_high = PROFILE[3:5]
    strip(body, rubber, hatch_low, hatch_high, (-.011,-.009), (.011,.009), .006, columns=2)
    for u in (-.15,.15):
        pull = blend(hatch_low, hatch_high, .59)
        body.rod(collar, point(pull,u,.018), point(blend(hatch_low,hatch_high,.66),u,.014), .011, sides=7)
    bottom, middle, top = PROFILE[3:6]
    lo = blend(bottom, middle, .41)
    high = blend(top, PROFILE[6], .65)
    for side in (-1, 1):
        def pocket(a, b, inner, outer, mat, kit, depth):
            left, right = (inner, outer) if side > 0 else (
                tuple(-u for u in outer), tuple(-u for u in inner))
            strip(kit, mat, a, b, left, right, depth, rows=4, columns=8)
        pocket(lo, middle, (.760, .804), (.885, .952), lightPocket, body, .022)
        pocket(middle, top, (.804, .816), (.952, .963), lightPocket, body, .022)
        pocket(top, high, (.816, .939), (.963, .976), lightPocket, body, .022)
        lens = led if sign > 0 else surfaceLens
        pocket(blend(lo, middle, .28), blend(lo, middle, .72),
               (.813, .839), (.879, .922), lens, lights, .035)

        def pane(t, u, depth):
            return point(blend(PROFILE[5], PROFILE[6], t), u * side, depth)
        base = pane(.024, .473, .035)
        knuckle = pane(.282, .345, .025)
        blade = pane(.440, .379, .018)
        body.rod(rubber, pane(.024, .473, .003), base, .030, sides=10, caps=True)
        body.rod(rubber, base, knuckle, .011, sides=7, caps=True)
        body.rod(rubber, knuckle, blade, .011, sides=7, caps=True)
        body.rail(rubber, 8, .009, lambda t: pane(.236 + .336*t, .427 - .079*t, .013), 6)

    # A low drawbar and rubber gaiter sit behind the bumper line.
    body.box(mask, 5.535 * sign, .615, 0, .321, .347, .927)
    body.box(collar, 5.710 * sign, .596, 0, .317, .208, .436)
    for width in (-.162, .162):
        body.rod(mask, (5.833*sign,.592,width), (5.881*sign,.592,width), .059, sides=10, caps=True)
    body.box(charcoal, 5.211 * sign, 1.277, 0, .575, .846, 2.228)
    body.box(collar, 5.229 * sign, 1.741, 0, .641, .091, 2.276)
    body.rod(steel, (5.038*sign,1.844,-.982), (5.038*sign,1.844,.982), .027, sides=10)


surfaceLens = surface('APM markers / red LED', 0xD13538, 7, .21, .02)

def roof(body):
    # Match the top contour of the cab fairing exactly, then curve the
    # roof to the extruded sides. The equipment no longer reads as a slab.
    height, length, width = PROFILE[-1]
    def top(u, t):
        v = 2*u-1
        x = (length-.342*abs(v)**3.4)*(2*t-1)
        y = height+.062*(1-(2*t-1)**8)*(1-.62*v*v)
        return x, y, width*v
    body.patch(pearlMetal,24,26,top)
    for side in (-1,1):
        def gutter(u, t):
            a = u*pi*.5
            x,y,z = top(1 if side > 0 else 0, t)
            return x, y-.186*(1-cos(a)), z+side*.204*sin(a)
        body.patch(pearlMetal,9,24,gutter)

    for x,length in ((-2.716,1.730),(2.697,1.764)):
        tiers=((3.362,.904,.592),(3.405,.887,.563),(3.508,.793,.509),(3.527,.771,.491))
        def plenum(u, v):
            angle=tau*u
            y,run,wide=spline(tiers,v)
            def rounded(a):
                return (1 if a >= 0 else -1)*abs(a)**.39
            return x+run*rounded(cos(angle))*length/1.730,y,wide*rounded(sin(angle))
        body.patch(collar,28,8,plenum)
        body.polygon(collar,*(plenum(i/28,1) for i in range(28)))
        for k in range(-5,6):
            body.box(grate,x+k*.106,3.532,0,.041,.015,.689)
    body.box(pearlMetal,0,3.433,0,.771,.129,.716)
