"""Ascendant and Midheaven, recomputed independently of Aura.

Aura derives both from its own GMST and obliquity. Here the sidereal time and the true
obliquity come from PyMeeus instead, and the angles are formed with Meeus's standard
formulas, so agreement means two separate chains reached the same answer.
"""
import json, math, datetime
from pymeeus.Epoch import Epoch
from pymeeus.Earth import Earth
from pymeeus.Coordinates import true_obliquity, nutation_longitude

D2R = math.pi / 180
R2D = 180 / math.pi


def norm(x):
    return x % 360


def angles(jd_utc, lat, lon_east):
    e = Epoch(jd_utc)
    # apparent sidereal time at Greenwich, in degrees
    theta0 = float(e.apparent_sidereal_time(float(true_obliquity(e)),
                                            float(nutation_longitude(e)))) * 360.0
    ramc = norm(theta0 + lon_east)          # local sidereal time, degrees
    eps = float(true_obliquity(e)) * D2R
    r = ramc * D2R
    phi = lat * D2R
    mc = norm(math.atan2(math.sin(r), math.cos(r) * math.cos(eps)) * R2D)
    asc = norm(math.atan2(math.cos(r),
                          -(math.sin(r) * math.cos(eps) + math.tan(phi) * math.sin(eps))) * R2D)
    return asc, mc


rows = json.load(open('angles.json'))
print('Ascendant and Midheaven: Aura vs an independent PyMeeus-based computation')
print(f"{'place':11}{'ASC Aura':>11}{'ASC check':>11}{'diff″':>9}   "
      f"{'MC Aura':>10}{'MC check':>10}{'diff″':>9}  fallback")

wa = wm = 0.0
for r in rows:
    jd = r['utc'] / 86400000.0 + 2440587.5
    a, m = angles(jd, r['lat'], r['lon'])
    da = abs((r['asc'] - a + 180) % 360 - 180) * 3600
    dm = abs((r['mc'] - m + 180) % 360 - 180) * 3600
    wa = max(wa, da); wm = max(wm, dm)
    print(f"{r['place'][:10]:11}{r['asc']:11.4f}{a:11.4f}{da:9.2f}   "
          f"{r['mc']:10.4f}{m:10.4f}{dm:9.2f}  {r['fallback']}")

print()
print(f"charts compared        : {len(rows)}")
print(f"worst Ascendant gap    : {wa:.2f} arcsec  ({wa/3600:.6f} deg)")
print(f"worst Midheaven gap    : {wm:.2f} arcsec  ({wm/3600:.6f} deg)")
print("A zodiac sign is 108000 arcsec wide.")
