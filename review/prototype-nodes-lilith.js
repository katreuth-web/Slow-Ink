/* Prototype and validation for the lunar nodes and Black Moon Lilith.
   Nothing here touches Aura. It exists to establish that the methods work and to
   measure how far apart the mean and true conventions actually are. */
const AE = require('/home/user/Slow-Ink/aura-planner/vendor/astronomy.browser.min.js');

const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const norm = x => ((x % 360) + 360) % 360;
const sep = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const T_of = date => (AE.MakeTime(date).tt) / 36525.0;   // Julian centuries TT from J2000

/* ---- mean elements, Meeus "Astronomical Algorithms" ch.47 ---- */
function meanNode(date) {          // mean ascending node
  const T = T_of(date);
  return norm(125.0445479 - 1934.1362891*T + 0.0020754*T*T + T*T*T/467441 - T*T*T*T/60616000);
}
function meanLilith(date) {        // mean lunar apogee = mean perigee + 180
  const T = T_of(date);
  const L = 218.3164477 + 481267.88123421*T - 0.0015786*T*T + T*T*T/538841 - T*T*T*T/65194000;
  const M = 134.9633964 + 477198.8675055*T + 0.0087414*T*T + T*T*T/69699 - T*T*T*T/14712000;
  return norm(L - M + 180);
}

/* ---- osculating elements of the Moon's orbit, in the ecliptic of date ---- */
function moonEclVec(date) {
  const v = AE.Ecliptic(AE.GeoMoon(date));   // ecliptic of date, AU
  return [v.vec.x, v.vec.y, v.vec.z];
}
function state(date) {
  const dt = 0.02;                            // days, central difference
  const t0 = AE.MakeTime(date);
  const a = moonEclVec(t0.AddDays(-dt)), b = moonEclVec(t0.AddDays(dt));
  const r = moonEclVec(t0);
  const v = [(b[0]-a[0])/(2*dt), (b[1]-a[1])/(2*dt), (b[2]-a[2])/(2*dt)];
  return { r, v };
}
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const mag = a => Math.sqrt(dot(a, a));

/* GM of the Earth-Moon system in AU^3/day^2 */
/* GM of the Earth-Moon system, AU^3/day^2. This constant ALREADY includes the
   Moon; multiplying by the mass ratio again overstates it by 1.23%, which rotates
   the computed apogee by up to 20 degrees. */
const MU = 8.997011546044e-10;

function trueNode(date) {
  const { r, v } = state(date);
  const h = cross(r, v);                       // orbital angular momentum
  const n = cross([0, 0, 1], h);               // line of nodes
  return norm(Math.atan2(n[1], n[0]) * R2D);
}
function trueLilith(date) {
  const { r, v } = state(date);
  const h = cross(r, v);
  const rm = mag(r);
  const vxh = cross(v, h);
  // eccentricity vector points at perigee; apogee is the opposite direction
  const e = [vxh[0]/MU - r[0]/rm, vxh[1]/MU - r[1]/rm, vxh[2]/MU - r[2]/rm];
  return norm(Math.atan2(e[1], e[0]) * R2D + 180);
}

/* ================= validation ================= */
console.log('LUNAR NODES AND BLACK MOON LILITH — prototype validation\n');

/* 1. true node, checked where it can be checked exactly:
      at a node crossing the Moon sits ON the node, so the two must agree. */
let t = AE.SearchMoonNode(new Date(Date.UTC(1700, 0, 1)));
let worstNode = 0, nChecks = 0, samples = [];
for (let i = 0; i < 400; i++) {
  const when = t.time;
  const moonLon = AE.EclipticGeoMoon(when).lon;
  const node = trueNode(when.date);
  // at a descending crossing the Moon is at the node + 180
  const d = Math.min(sep(moonLon, node), sep(moonLon, node + 180));
  worstNode = Math.max(worstNode, d);
  if (samples.length < 3) samples.push({ when: when.date.toISOString().slice(0,10), moonLon: +moonLon.toFixed(5), node: +node.toFixed(5) });
  nChecks++;
  t = AE.NextMoonNode(t);
}
samples.forEach(s => console.log(`    crossing ${s.when}: Moon ${s.moonLon}°, computed node ${s.node}°`));
console.log(`1. True node vs ${nChecks} engine-found node crossings (1700 onward)`);
console.log(`   worst disagreement: ${(worstNode*3600).toFixed(2)} arcsec (${worstNode.toFixed(6)}°)\n`);

/* 2. true Lilith, checked at lunar apogee: the Moon is AT the apogee point then. */
let ap = AE.SearchLunarApsis(new Date(Date.UTC(1700, 0, 1)));
let worstLil = 0, nAp = 0;
for (let i = 0; i < 600 && nAp < 300; i++) {
  if (ap.kind === AE.ApsisKind.Apocenter) {
    const moonLon = AE.EclipticGeoMoon(ap.time).lon;
    worstLil = Math.max(worstLil, sep(moonLon, trueLilith(ap.time.date)));
    nAp++;
  }
  ap = AE.NextLunarApsis(ap);
}
console.log(`2. True (osculating) Lilith vs ${nAp} engine-found lunar apogees`);
console.log(`   worst disagreement: ${(worstLil*3600).toFixed(2)} arcsec (${worstLil.toFixed(6)}°)\n`);

/* 3. how far apart are the mean and true conventions, in practice? */
function spread(fnMean, fnTrue, label) {
  let worst = 0, sum = 0, n = 0, worstWhen = '';
  for (let d = 0; d < 20000; d += 7) {
    const when = new Date(Date.UTC(1900, 0, 1 + d));
    const s = sep(fnMean(when), fnTrue(when));
    sum += s; n++;
    if (s > worst) { worst = s; worstWhen = when.toISOString().slice(0, 10); }
  }
  console.log(`${label}`);
  console.log(`   mean difference ${(sum/n).toFixed(3)}°, largest ${worst.toFixed(3)}° (on ${worstWhen})`);
}
console.log('3. Mean versus true, sampled weekly over ~55 years from 1900');
spread(meanNode, trueNode, '   Node:');
spread(meanLilith, trueLilith, '   Black Moon Lilith:');

/* 4. a worked example, for the report */
const ex = new Date(Date.UTC(1985, 2, 12, 9, 30));
console.log('\n4. Worked example — 1985-03-12 09:30 UTC');
const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const show = (name, lon) => {
   const s = SIGNS[Math.floor(norm(lon)/30)], d = norm(lon) % 30;
   console.log(`   ${name.padEnd(22)} ${norm(lon).toFixed(4).padStart(9)}°   ${s} ${Math.floor(d)}°${String(Math.round((d%1)*60)).padStart(2,'0')}′`);
};
show('mean North Node', meanNode(ex));
show('mean South Node', meanNode(ex) + 180);
show('true North Node', trueNode(ex));
show('true South Node', trueNode(ex) + 180);
show('mean Black Moon Lilith', meanLilith(ex));
show('true Black Moon Lilith', trueLilith(ex));
