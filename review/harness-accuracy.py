"""Aura's geocentric ecliptic longitudes vs PyMeeus, all ten bodies.

Method. PyMeeus gives apparent geocentric longitude directly for the Sun and Moon.
For the planets it gives heliocentric position only, so the geocentric vector is formed
here: Earth and planet heliocentric rectangular coordinates, differenced, with the
light-time correction iterated three times. That is the same quantity Aura computes via
Astronomy Engine's GeoVector + Ecliptic, so the two are directly comparable.

Pluto is included only for 1885-2099: PyMeeus raises outside that window.
"""
import json, datetime, math, collections
from pymeeus.Epoch import Epoch
from pymeeus.Sun import Sun
from pymeeus.Moon import Moon
from pymeeus.Earth import Earth
from pymeeus import Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune
from pymeeus.Pluto import Pluto
from pymeeus.Coordinates import precession_ecliptical
from pymeeus.Angle import Angle

J2000 = Epoch(2000, 1, 1.5)

MOD = {'Mercury': Mercury.Mercury, 'Venus': Venus.Venus, 'Mars': Mars.Mars,
       'Jupiter': Jupiter.Jupiter, 'Saturn': Saturn.Saturn,
       'Uranus': Uranus.Uranus, 'Neptune': Neptune.Neptune, 'Pluto': Pluto}
D2R = math.pi / 180
ORDER = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']
PLUTO_MIN, PLUTO_MAX = 1885, 2099


def ep(s):
    t = datetime.datetime.fromisoformat(s.replace('Z', '+00:00'))
    return Epoch(t.year, t.month, t.day + (t.hour + t.minute / 60 + t.second / 3600) / 24)


def vec(lo, la, r):
    lo, la = float(lo) * D2R, float(la) * D2R
    return (r * math.cos(la) * math.cos(lo), r * math.cos(la) * math.sin(lo), r * math.sin(la))


def geo(name, e):
    """Geocentric ecliptic longitude, referred to the equinox of date.

    Meeus gives Pluto in the J2000 frame while VSOP87 gives the other planets in the
    frame of date, so Pluto's result is precessed to date before it is returned.
    Skipping that step makes Pluto look ~1.4 degrees wrong per century from 2000.
    """
    el, eb, er = Earth.geometric_heliocentric_position(e)
    ex, ey, ez = vec(el, eb, er)
    tau = 0
    for _ in range(3):
        pl, pb, pr = MOD[name].geometric_heliocentric_position(Epoch(e.jde() - tau))
        px, py, pz = vec(pl, pb, pr)
        dx, dy, dz = px - ex, py - ey, pz - ez
        tau = 0.0057755183 * math.sqrt(dx * dx + dy * dy + dz * dz)
    lon = math.degrees(math.atan2(dy, dx)) % 360
    if name == 'Pluto':
        lat = math.degrees(math.atan2(dz, math.hypot(dx, dy)))
        lon2, _ = precession_ecliptical(J2000, e, Angle(lon), Angle(lat))
        lon = float(lon2) % 360
    return lon


def diff(a, b):
    return abs((a - b + 180) % 360 - 180)


data = json.load(open('aura_pos.json'))
assert min(int(c['utcISO'][:4]) for c in data) >= 1583, "proleptic-Gregorian vs Julian mismatch"

era = lambda y: ('1700-1799' if y < 1800 else '1800-1899' if y < 1900 else '1900-1999' if y < 2000
                 else '2000-2099' if y < 2100 else '2100-2200')
ERAS = ['1700-1799', '1800-1899', '1900-1999', '2000-2099', '2100-2200']

errs = collections.defaultdict(list)
byera = collections.defaultdict(list)
worst = {}
counted = collections.Counter()

for ch in data:
    e = ep(ch['utcISO'])
    y = int(ch['utcISO'][:4])
    for n in ORDER:
        if n == 'Pluto' and not (PLUTO_MIN <= y <= PLUTO_MAX):
            continue
        if n == 'Sun':
            l, _, _ = Sun.apparent_geocentric_position(e); r = float(l.to_positive())
        elif n == 'Moon':
            l, _, _, _ = Moon.apparent_ecliptical_pos(e); r = float(l) % 360
        else:
            r = geo(n, e)
        d = diff(ch['pos'][n], r)
        errs[n].append(d)
        byera[(n, era(y))].append(d)
        counted[n] += 1
        if d > worst.get(n, (0,))[0]:
            worst[n] = (d, ch['utcISO'])

print('AURA (current HEAD) vs PyMeeus — geocentric apparent ecliptic longitude')
print('charts:', len(data), '  body-positions compared:', sum(counted.values()))
print('dates per era:', {k: sum(1 for c in data if era(int(c['utcISO'][:4])) == k) for k in ERAS})
print('Pluto compared on', counted['Pluto'], 'dates (PyMeeus Pluto is valid 1885-2099 only)')

print('\nMEAN absolute error, degrees')
print(f"{'body':9}" + ''.join(f"{e:>12}" for e in ERAS) + f"{'ALL':>10}")
for n in ORDER:
    row = ''.join(f"{(sum(byera[(n,e)])/len(byera[(n,e)])):12.5f}" if byera[(n, e)] else f"{'-':>12}" for e in ERAS)
    print(f"{n:9}{row}{sum(errs[n])/len(errs[n]):10.5f}")

print('\nMAXIMUM absolute error, degrees   (and in arcminutes)')
print(f"{'body':9}{'max deg':>12}{'max arcmin':>13}{'% of a sign':>13}   worst date")
for n in ORDER:
    m, iso = worst[n]
    print(f"{n:9}{m:12.5f}{m*60:13.2f}{m/30*100:12.4f}%   {iso[:10]}")

print('\nMAXIMUM absolute error by era, degrees')
print(f"{'body':9}" + ''.join(f"{e:>12}" for e in ERAS))
for n in ORDER:
    print(f"{n:9}" + ''.join(f"{max(byera[(n,e)]):12.5f}" if byera[(n, e)] else f"{'-':>12}" for e in ERAS))

allmax = max(worst[n][0] for n in ORDER)
nomoon = max(worst[n][0] for n in ORDER if n != 'Moon')
print(f"\nworst of all bodies      : {allmax:.5f} deg  ({allmax*60:.2f} arcmin)")
print(f"worst excluding the Moon : {nomoon:.5f} deg  ({nomoon*60:.2f} arcmin)")
print(f"a zodiac sign is 30 deg wide; the worst case is {allmax/30*100:.4f}% of one")
