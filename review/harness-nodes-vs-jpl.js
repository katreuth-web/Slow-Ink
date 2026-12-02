/* INDEPENDENT validation of the true node and true Lilith.
   Reference: JPL Horizons osculating elements for the Moon (geocentric, ecliptic of
   J2000). The comparison is done in the J2000 ecliptic so no precession step is
   involved, and the engine's own event-search functions are not used at all. */
const fs = require('fs');
const AE = require('/home/user/Slow-Ink/aura-planner/vendor/astronomy.browser.min.js');
const S = '/tmp/claude-0/-home-user-Slow-Ink/13e99d9a-dcb4-5949-94a1-9c8982c0fad1/scratchpad/';

const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const norm = x => ((x % 360) + 360) % 360;
const sepd = (a, b) => { const d = Math.abs(norm(a) - norm(b)) % 360; return d > 180 ? 360 - d : d; };
const EPS0 = 23.4392911 * D2R;                 // mean obliquity at J2000

/* ---- parse Horizons element sets ---- */
function elements() {
  const txt = fs.readFileSync(S + 'hz/moon_elements.txt', 'utf8');
  const body = txt.split('$$SOE')[1].split('$$EOE')[0].split('\n');
  const out = [];
  for (let i = 0; i < body.length; i++) {
    const h = body[i].match(/^(\d+\.\d+)\s+=\s+A\.D\.\s+(\d{4}-[A-Za-z]{3}-\d{2})/);
    if (!h) continue;
    const blob = body.slice(i, i + 5).join(' ');
    const g = k => { const m = blob.match(new RegExp(k + '\\s*=\\s*([-\\d.E+]+)')); return m ? parseFloat(m[1]) : null; };
    out.push({ jdTDB: parseFloat(h[1]), date: h[2], IN: g('IN'), OM: g('OM'), W: g('W ') });
  }
  return out;
}

/* ---- find the AstroTime whose TT matches a target TDB instant ---- */
function atTT(jdTDB) {
  const target = jdTDB - 2451545.0;            // TT days from J2000 (TDB ~ TT to 2 ms)
  let ut = target;
  for (let i = 0; i < 4; i++) {
    const t = AE.MakeTime(ut);
    ut += target - t.tt;
  }
  return AE.MakeTime(ut);
}

/* ---- Moon state in the J2000 ECLIPTIC, from the engine ---- */
function eqjToEcl(v) {
  return [v.x, v.y * Math.cos(EPS0) + v.z * Math.sin(EPS0), -v.y * Math.sin(EPS0) + v.z * Math.cos(EPS0)];
}
function state(t) {
  const dt = 0.02;
  const r = eqjToEcl(AE.GeoMoon(t));
  const a = eqjToEcl(AE.GeoMoon(t.AddDays(-dt)));
  const b = eqjToEcl(AE.GeoMoon(t.AddDays(dt)));
  return { r, v: [(b[0]-a[0])/(2*dt), (b[1]-a[1])/(2*dt), (b[2]-a[2])/(2*dt)] };
}
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const mag = a => Math.sqrt(dot(a, a));
/* GM of the Earth-Moon system, AU^3/day^2. This constant ALREADY includes the
   Moon; multiplying by the mass ratio again overstates it by 1.23%, which rotates
   the computed apogee by up to 20 degrees. */
const MU = 8.997011546044e-10;

function auraNode(t) {
  const { r, v } = state(t);
  const n = cross([0, 0, 1], cross(r, v));
  return norm(Math.atan2(n[1], n[0]) * R2D);
}
function auraApogee(t) {
  const { r, v } = state(t);
  const h = cross(r, v), rm = mag(r), vxh = cross(v, h);
  const e = [vxh[0]/MU - r[0]/rm, vxh[1]/MU - r[1]/rm, vxh[2]/MU - r[2]/rm];
  return norm(Math.atan2(e[1], e[0]) * R2D + 180);
}

/* ---- Horizons apogee longitude, projected onto the ecliptic ---- */
function hzApogee(el) {
  const u = (el.W + 180) * D2R, i = el.IN * D2R;
  return norm(el.OM + Math.atan2(Math.sin(u) * Math.cos(i), Math.cos(u)) * R2D);
}

const rows = elements();
console.log('TRUE NODE AND TRUE LILITH vs JPL HORIZONS OSCULATING ELEMENTS');
console.log('Frame: ecliptic of J2000 on both sides, so no precession is involved.');
console.log('The engine\'s SearchMoonNode / SearchLunarApsis are NOT used here.\n');
console.log('date'.padEnd(14) + 'node JPL'.padStart(11) + 'node Aura'.padStart(11) + 'diff"'.padStart(9) +
            '   ' + 'apogee JPL'.padStart(11) + 'apogee Aura'.padStart(12) + 'diff"'.padStart(9));

let wn = 0, wa = 0, wnd = '', wad = '';
rows.forEach(el => {
  const t = atTT(el.jdTDB);
  const an = auraNode(t), aa = auraApogee(t);
  const hn = norm(el.OM), ha = hzApogee(el);
  const dn = sepd(an, hn) * 3600, da = sepd(aa, ha) * 3600;
  if (dn > wn) { wn = dn; wnd = el.date; }
  if (da > wa) { wa = da; wad = el.date; }
  if (rows.indexOf(el) % 5 === 0) {
    console.log(el.date.padEnd(14) + hn.toFixed(4).padStart(11) + an.toFixed(4).padStart(11) +
                dn.toFixed(2).padStart(9) + '   ' + ha.toFixed(4).padStart(11) +
                aa.toFixed(4).padStart(12) + da.toFixed(2).padStart(9));
  }
});
console.log(`\ncompared at ${rows.length} instants from ${rows[0].date} to ${rows[rows.length-1].date}`);
console.log(`worst true-node disagreement   : ${wn.toFixed(2)} arcsec  (${wnd})`);
console.log(`worst true-Lilith disagreement : ${wa.toFixed(2)} arcsec  (${wad})`);

/* ---- ascending versus descending crossings ---- */
console.log('\nASCENDING VERSUS DESCENDING NODE CROSSINGS');
console.log('At an ascending crossing the Moon moves south-to-north, so its ecliptic');
console.log('latitude goes from negative to positive. The node itself is the ASCENDING');
console.log('point; at a descending crossing the Moon sits opposite it.\n');
console.log('crossing'.padEnd(12) + 'kind'.padEnd(12) + 'lat before'.padStart(11) +
            'lat after'.padStart(10) + 'Moon lon'.padStart(10) + 'node'.padStart(10) + 'offset'.padStart(9));
let ev = AE.SearchMoonNode(new Date(Date.UTC(1985, 0, 1)));
let okAsc = 0, okDesc = 0, bad = 0;
for (let i = 0; i < 8; i++) {
  const t = ev.time;
  const latB = AE.EclipticGeoMoon(t.AddDays(-0.5)).lat;
  const latA = AE.EclipticGeoMoon(t.AddDays(0.5)).lat;
  const lon = AE.EclipticGeoMoon(t).lon;
  const node = auraNode(t);
  const offset = sepd(lon, node) < 1 ? 'at node' : (sepd(lon, node + 180) < 1 ? '+180°' : 'MISMATCH');
  const kind = ev.kind === AE.NodeEventKind.Ascending ? 'Ascending' : 'Descending';
  const consistent = (kind === 'Ascending' && latB < 0 && latA > 0 && offset === 'at node')
                  || (kind === 'Descending' && latB > 0 && latA < 0 && offset === '+180°');
  if (!consistent) bad++; else if (kind === 'Ascending') okAsc++; else okDesc++;
  console.log(t.date.toISOString().slice(0,10).padEnd(12) + kind.padEnd(12) +
              latB.toFixed(3).padStart(11) + latA.toFixed(3).padStart(10) +
              lon.toFixed(3).padStart(10) + node.toFixed(3).padStart(10) + offset.padStart(9));
  ev = AE.NextMoonNode(ev);
}
console.log(`\nascending crossings correct: ${okAsc}   descending correct: ${okDesc}   inconsistent: ${bad}`);
