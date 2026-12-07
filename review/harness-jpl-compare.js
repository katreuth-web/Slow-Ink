/* Aura vs JPL Horizons, directly. Horizons chose the instants; Aura is asked for
   exactly those. QUANTITIES=31 is apparent geocentric ecliptic-of-date longitude,
   which is the frame Aura computes. */
const pw = require('playwright');
const fs = require('fs');
const S = '/tmp/claude-0/-home-user-Slow-Ink/13e99d9a-dcb4-5949-94a1-9c8982c0fad1/scratchpad/';
const U = 'file:///home/user/Slow-Ink/aura-planner/index.html';

const MONTH = { Jan:1, Feb:2, Mar:3, Apr:4, May:5, Jun:6, Jul:7, Aug:8, Sep:9, Oct:10, Nov:11, Dec:12 };
const FILES = [
  ['sun.txt', 'Sun'], ['moon.txt', 'Moon'],
  ['jupiter.txt', 'Jupiter'], ['jupiter_bary.txt', 'Jupiter'],
  ['saturn_bary.txt', 'Saturn'], ['pluto_bary.txt', 'Pluto']
];

function parse(file) {
  const txt = fs.readFileSync(S + 'hz/' + file, 'utf8');
  const body = txt.split('$$SOE')[1].split('$$EOE')[0];
  const rows = [];
  body.split('\n').forEach(l => {
    const m = l.match(/^\s*(\d{4})-([A-Za-z]{3})-(\d{2})\s+(\d{2}):(\d{2}):?(\d{2})?\s+([-\d.]+)\s+([-\d.]+)/);
    if (m) {
      rows.push({
        iso: `${m[1]}-${String(MONTH[m[2]]).padStart(2,'0')}-${m[3]}T${m[4]}:${m[5]}:${m[6]||'00'}.000Z`,
        lon: parseFloat(m[7])
      });
    }
  });
  return rows;
}

(async () => {
  const sets = FILES.map(([f, body]) => ({ file: f, body, rows: parse(f) }));
  sets.forEach(s => { if (!s.rows.length) throw new Error('no rows parsed from ' + s.file); });

  const br = await pw.chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const p = await (await br.newContext()).newPage();
  await p.goto(U);
  await p.waitForTimeout(1800);

  console.log('AURA vs JPL HORIZONS — apparent geocentric ecliptic longitude of date');
  console.log('Horizons CENTER=500@399 (geocentric), QUANTITIES=31, CAL_TYPE=GREGORIAN, ANG_FORMAT=DEG');
  console.log();
  console.log('file                 body      n    mean″     max″   worst date');

  const summary = [];
  for (const s of sets) {
    const got = await p.evaluate(([body, rows]) => {
      const ast = window.Aura._astro;
      return rows.map(r => ast.pos(body, new Date(r.iso)).lon);
    }, [s.body, s.rows]);
    let sum = 0, max = 0, worst = '';
    s.rows.forEach((r, i) => {
      const d = Math.abs(((got[i] - r.lon + 180) % 360 + 360) % 360 - 180) * 3600;
      sum += d;
      if (d > max) { max = d; worst = r.iso.slice(0, 10); }
    });
    const mean = sum / s.rows.length;
    summary.push({ file: s.file, body: s.body, n: s.rows.length, mean, max, worst });
    console.log(`${s.file.padEnd(20)} ${s.body.padEnd(8)} ${String(s.rows.length).padStart(3)}  ${mean.toFixed(3).padStart(7)}  ${max.toFixed(3).padStart(7)}   ${worst}`);
  }

  console.log();
  const jc = summary.find(x => x.file === 'jupiter.txt');
  const jb = summary.find(x => x.file === 'jupiter_bary.txt');
  console.log('Jupiter, centre (599) vs barycentre (5):');
  console.log('  centre     mean ' + jc.mean.toFixed(3) + '″  max ' + jc.max.toFixed(3) + '″');
  console.log('  barycentre mean ' + jb.mean.toFixed(3) + '″  max ' + jb.max.toFixed(3) + '″');
  console.log('  -> Aura matches the ' + (jc.mean < jb.mean ? 'planet CENTRE' : 'system BARYCENTRE') + ' convention');

  const biggest = summary.reduce((a, b) => (b.max > a.max ? b : a));
  console.log();
  console.log(`worst disagreement anywhere: ${biggest.max.toFixed(2)}″ (${(biggest.max/3600).toFixed(6)}°) — ${biggest.body} on ${biggest.worst}`);
  console.log('a zodiac sign is 108000″ wide');

  fs.writeFileSync(S + 'hz_summary.json', JSON.stringify(summary, null, 1));
  await br.close();
})();
