"""Maximum error of a four-day table with Catmull-Rom cubic interpolation.

For each body and epoch, a year of daily Horizons longitudes is fetched. Every fourth
day is kept as the stored table; the three days between each pair are reconstructed and
compared against the real daily value. Reported is the WORST error, not the mean.
"""
import re, glob, os

MON = {'Jan':1,'Feb':2,'Mar':3,'Apr':4,'May':5,'Jun':6,'Jul':7,'Aug':8,'Sep':9,'Oct':10,'Nov':11,'Dec':12}


def parse(path):
    txt = open(path).read()
    if '$$SOE' not in txt:
        return []
    body = txt.split('$$SOE')[1].split('$$EOE')[0]
    out = []
    for l in body.split('\n'):
        m = re.match(r'\s*(\d{4})-([A-Za-z]{3})-(\d{2})\s+(\d{2}):(\d{2}):?(\d{2})?\s+([-\d.]+)', l)
        if m:
            out.append(float(m.group(7)))
    return out


def unwrap(v):
    """Remove the 360 degree wrap so interpolation is continuous."""
    out = [v[0]]
    for x in v[1:]:
        d = x - out[-1]
        while d > 180: x -= 360; d = x - out[-1]
        while d < -180: x += 360; d = x - out[-1]
        out.append(x)
    return out


def catmull(y0, y1, y2, y3, t):
    a0 = -0.5*y0 + 1.5*y1 - 1.5*y2 + 0.5*y3
    a1 = y0 - 2.5*y1 + 2*y2 - 0.5*y3
    a2 = -0.5*y0 + 0.5*y2
    return ((a0*t + a1)*t + a2)*t + y1


PLAN = {'chiron': 4, 'ceres': 2, 'pallas': 2, 'juno': 2, 'vesta': 2}
print('Proposed table spacing, Catmull-Rom cubic interpolation, checked against daily Horizons values')
print(f"{'body':9}{'step':>5}{'epoch':>7}{'days':>6}{'deg/day':>10}{'max err deg':>14}{'max err arcsec':>16}")
rows = []
for body, STEP in PLAN.items():
    for yr in [1700, 2000, 2200]:
        path = f'hz/{body}_{yr}.txt'
        if not os.path.exists(path):
            continue
        v = parse(path)
        if len(v) < 60:
            print(f"{body:9}{STEP:>5}{yr:>7}{'(no data)':>6}")
            continue
        v = unwrap(v)
        speed = max(abs(v[i+1]-v[i]) for i in range(len(v)-1))
        worst = 0.0
        for i in range(STEP, len(v) - 2*STEP, STEP):
            for k in range(1, STEP):
                est = catmull(v[i-STEP], v[i], v[i+STEP], v[i+2*STEP], k/STEP)
                worst = max(worst, abs(est - v[i+k]))
        rows.append((body, yr, worst))
        print(f"{body:9}{STEP:>5}{yr:>7}{len(v):>6}{speed:>10.4f}{worst:>14.7f}{worst*3600:>16.4f}")

if rows:
    w = max(rows, key=lambda r: r[2])
    print()
    print(f"worst across every body and epoch: {w[2]*3600:.4f} arcsec  ({w[2]:.7f} deg)  — {w[0]} in {w[1]}")
    print(f"that is 1 part in {int(30/w[2]):,} of a zodiac sign")
