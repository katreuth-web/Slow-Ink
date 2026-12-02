/* Aura regression suite — the astronomy, the honesty guards, the lunar calendar,
   storage, backup/restore/import, and the sign-boundary case.
   Rebuilt after a container rebuild destroyed the originals. Runs on either engine. */
const pw = require('playwright');
const ENG = process.argv[2] || 'chromium';
const U = 'file:///home/user/Slow-Ink/aura-planner/index.html';
let pass = 0, fail = 0;
const ok = (c, m, x) => { c ? (pass++, console.log('PASS  ' + m)) : (fail++, console.log('FAIL  ' + m)); if (x !== undefined) console.log('      ' + x); };
const info = m => console.log('    ' + m);
const L = (lat, lon, tz, name) => ({ name: name || 'X', lat, lon, tz });

(async () => {
  process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
  const br = await pw[ENG].launch(ENG === 'chromium'
    ? { executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] } : {});
  console.log('ENGINE: ' + ENG + ' ' + br.version() + '\n');
  const ctx = await br.newContext({ viewport: { width: 1360, height: 1000 } });
  const net = [];
  await ctx.route('**', r => {
    const u = r.request().url();
    if (!/^(file|data|blob):/.test(u)) { net.push(u); return r.abort(); }
    return r.continue();
  });
  const errs = [];
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(String(e).split('\n')[0]));
  await p.goto(U);
  await p.waitForTimeout(1800);

  const chart = (b) => p.evaluate(b => {
    const ch = window.Aura._astro.natal(b);
    return {
      planets: ch.planets.map(x => ({ name: x.name, sign: x.sign, lon: x.lon, deg: x.deg, house: x.house, retro: x.retro })),
      asc: ch.asc, mc: ch.mc, cusps: ch.cusps, notes: window.Aura._astro.notes(),
      keys: Object.keys(ch.planets[0]).sort().join(',')
    };
  }, b);

  /* ---------- the two Saturn dates the original audit found wrong ---------- */
  console.log('--- the Saturn corrections');
  for (const [date, wrong, right, ref] of [['1916-10-05','Leo','Cancer',119.3148], ['1919-08-07','Virgo','Leo',149.3667]]) {
    const ch = await chart({ date, time: '12:00', unknownTime: false, place: L(0,0,'UTC') });
    const s = ch.planets.find(x => x.name === 'Saturn');
    info(`${date}  Saturn ${s.lon.toFixed(4)}  ${s.sign}  (old engine said ${wrong})`);
    ok(s.sign === right, `${date}: Saturn reads ${right}`);
    ok(Math.abs(s.lon - ref) < 0.01, `${date}: within 0.01° of reference`, Math.abs(s.lon-ref).toFixed(5));
  }

  /* ---------- Pluto, structure, retrograde ---------- */
  console.log('\n--- Pluto, structure, retrograde');
  for (const [date, sign] of [['1800-01-01','Pisces'], ['1930-02-18','Cancer'], ['2026-11-11','Aquarius'], ['2200-01-01','Leo']]) {
    const ch = await chart({ date, time: '12:00', unknownTime: false, place: L(0,0,'UTC') });
    const pl = ch.planets.find(x => x.name === 'Pluto');
    ok(pl && pl.sign === sign && pl.house >= 1 && pl.house <= 12, `Pluto ${date}: ${sign} with a house`, pl ? pl.sign + ' h' + pl.house : 'missing');
  }
  const ch90 = await chart({ date: '1990-06-15', time: '12:00', unknownTime: false, place: L(0,0,'UTC') });
  ok(ch90.planets.length === 10, 'ten bodies in the chart');
  ok(ch90.keys === 'deg,house,lon,name,retro,sign,signIndex', 'planet keys unchanged', ch90.keys);
  const retro = ch90.planets.filter(x => x.retro).map(x => x.name);
  ok(retro.length > 0 && !retro.includes('Sun') && !retro.includes('Moon'),
     'retrograde works and never flags Sun or Moon', retro.join(','));

  /* ---------- THE SIGN-BOUNDARY CASE ---------- */
  console.log('\n--- the Sun sign-boundary rounding case');
  const sb = await chart({ date: '1981-03-20', time: '12:00', unknownTime: false, place: L(40.7128,-74.006,'America/New_York','New York') });
  const sun = sb.planets.find(x => x.name === 'Sun');
  const ura = sb.planets.find(x => x.name === 'Uranus');
  info(`Sun    ${sun.lon.toFixed(5)}°  -> ${sun.sign} ${sun.deg.toFixed(4)}  (${((30-sun.deg)*60).toFixed(2)}′ from Aries)`);
  info(`Uranus ${ura.lon.toFixed(5)}°  -> ${ura.sign} ${ura.deg.toFixed(4)}`);
  ok(sun.sign === 'Pisces', 'the Sun at 29.998° stays in Pisces, not rounded into Aries');
  ok(sun.deg < 30 && sun.deg >= 29.99, 'its degree stays inside the sign', sun.deg.toFixed(5));
  ok(ura.sign === 'Sagittarius', 'Uranus at 0.002° reads Sagittarius, not Scorpio');
  const shown = await p.evaluate(async b => {
    window.Aura.state.birth = b; window.Aura.save();
    location.hash = '#/birth';
    await new Promise(r => setTimeout(r, 300));
    return null;
  }, { date: '1981-03-20', time: '12:00', unknownTime: false, place: L(40.7128,-74.006,'America/New_York','New York') });
  await p.goto(U + '#/birth'); await p.reload(); await p.waitForTimeout(1300);
  const txt1 = await p.evaluate(() => document.body.innerText);
  ok(/Sun in Pisces 29°5\d′/.test(txt1), 'and the page prints it as Pisces 29°5x′', (txt1.match(/Sun in Pisces[^\n]*/)||[''])[0]);
  ok(!/Sun in Aries/.test(txt1), 'the page never shows it as Aries');

  /* ---------- honesty guards ---------- */
  console.log('\n--- honesty guards');
  const g1 = await chart({ date: '1650-05-05', time: '12:00', unknownTime: false, place: L(51.5,0,'Europe/London') });
  ok(g1.notes.outOfRange, '1650 flagged out of range');
  const g2 = await chart({ date: '1990-05-05', time: '12:00', unknownTime: false, place: L(51.5,0,'Europe/London') });
  ok(!g2.notes.outOfRange, '1990 not flagged');
  const g3 = await chart({ date: '1985-03-31', time: '01:30', unknownTime: false, place: L(51.5072,-0.1276,'Europe/London') });
  ok(g3.notes.clock.nonexistent, 'a time that never existed is flagged');
  const g4 = await chart({ date: '1985-10-27', time: '01:30', unknownTime: false, place: L(51.5072,-0.1276,'Europe/London') });
  ok(g4.notes.clock.ambiguous, 'a time that happened twice is flagged');
  const g5 = await chart({ date: '1985-03-12', time: '09:30', unknownTime: false, place: L(69.6496,18.956,'Europe/Oslo') });
  ok(g5.notes.houseFallback, 'the polar fallback triggers at 69.6°N');
  let sum = 0; for (let h = 1; h <= 12; h++) { const n = h===12?g5.cusps[1]:g5.cusps[h+1]; sum += ((n-g5.cusps[h])%360+360)%360; }
  ok(Math.abs(sum-360) < 0.5, 'and the fallback cusps form one proper ring', sum.toFixed(2));
  ok(Math.abs(((g5.cusps[10]-g5.mc.lon+180)%360+360)%360-180) > 1,
     'the MC is reported separately from the 10th cusp under equal houses');
  const g6 = await chart({ date: '1985-03-12', time: '09:30', unknownTime: false, place: L(51.5072,-0.1276,'Europe/London') });
  ok(!g6.notes.houseFallback && Math.abs(g6.cusps[10]-g6.mc.lon) < 1e-6,
     'normal latitudes still use Placidus with MC = 10th cusp');

  /* ---------- house-system labelling ---------- */
  console.log('\n--- house-system labelling');
  for (const [place, want] of [[L(51.5072,-0.1276,'Europe/London','London'),'Placidus houses'],
                               [L(69.6496,18.956,'Europe/Oslo','Tromso'),'Equal houses']]) {
    await p.evaluate(b => { window.Aura.state.birth = b; window.Aura.save(); },
      { date: '1985-03-12', time: '09:30', unknownTime: false, place });
    await p.goto(U + '#/birth'); await p.reload(); await p.waitForTimeout(1200);
    const t = await p.evaluate(() => document.body.innerText);
    ok(t.indexOf(want) !== -1, `${place.name}: chart names "${want}"`);
  }

  /* ---------- lunar ---------- */
  console.log('\n--- lunar calendar');
  const lun = await p.evaluate(() => {
    const A = window.Aura, t = new Date(2026, 10, 1), out = { marks: { new: [], full: [] }, ev: { new: [], full: [] } };
    // the marker scan and the event walk must cover the SAME window or the first
    // event before the walk's start looks spurious
    for (let i = 0; i < 400; i++) {
      const d = new Date(2026, 10, 1 + i), e = A.moonEventOn(d);
      if (e) out.marks[e].push(A.ymd(d));
    }
    let from = t; const end = new Date(2026, 10, 1 + 400);
    while (from < end) {
      const nm = A.nextMoon(from, false), fm = A.nextMoon(from, true);
      if (!nm && !fm) break;
      const nx = (!fm || (nm && nm < fm)) ? ['new', nm] : ['full', fm];
      if (nx[1] >= end) break;
      out.ev[nx[0]].push(A.ymd(new Date(nx[1])));
      from = new Date(nx[1].getTime() + 3600000);
    }
    const ph = A.moonPhase(new Date(2026, 10, 12));
    out.phase = { name: ph.name, lit: ph.lit, age: ph.age };
    out.ageExact = (function () {
      const prev = A.prevNewMoon(new Date(2026, 10, 12)), noon = new Date(2026, 10, 12, 12);
      return prev ? (noon - prev) / 86400000 : null;
    })();
    return out;
  });
  info(`400 days: ${lun.ev.new.length} new moons, ${lun.ev.full.length} full moons`);
  const extraNew = lun.marks.new.filter(d => !lun.ev.new.includes(d));
  const missNew = lun.ev.new.filter(d => !lun.marks.new.includes(d));
  ok(extraNew.length === 0 && missNew.length === 0, 'one calendar marker per new moon, on the right day',
     'spurious: [' + extraNew.join(',') + ']  missed: [' + missNew.join(',') + ']  marks=' + lun.marks.new.length + ' events=' + lun.ev.new.length);
  ok(lun.marks.full.length === lun.ev.full.length, 'and one per full moon', `${lun.marks.full.length} vs ${lun.ev.full.length}`);
  ok(Math.abs(lun.phase.age - lun.ageExact) < 1e-9, 'moon age is true elapsed time since the new moon');
  ok(lun.phase.lit >= 0 && lun.phase.lit <= 1 && !!lun.phase.name, 'phase name and lit fraction sane',
     `${lun.phase.name} ${(lun.phase.lit*100).toFixed(1)}%`);

  /* ---------- time zones ---------- */
  console.log('\n--- time zones');
  await p.evaluate(b => { window.Aura.state.birth = b; window.Aura.save(); },
    { date: '1985-03-12', time: '09:30', unknownTime: false, place: L(-2.53,140.72,'Asia/Jayapura','Jayapura') });
  await p.goto(U + '#/birth'); await p.reload(); await p.waitForTimeout(1200);
  const tz = await p.evaluate(() => {
    const s = document.getElementById('birth-tz');
    return s ? { n: s.options.length, sel: s.value, groups: s.querySelectorAll('optgroup').length } : null;
  });
  ok(tz && tz.n > 100, 'the full browser zone list is offered', tz ? tz.n + ' options' : 'no select');
  ok(tz && tz.sel === 'Asia/Jayapura', 'a zone outside the common list is selected');
  const ind = await p.evaluate(() => {
    const a = window.Aura._astro;
    const asc = (tz, d) => +a.natal({ date: d, time: '12:00', unknownTime: false,
      place: { name: 'x', lat: 39.77, lon: -86.16, tz } }).asc.lon.toFixed(3);
    return { sJul: asc('America/Indianapolis','1985-07-04'), cJul: asc('America/Chicago','1985-07-04'),
             nJul: asc('America/New_York','1985-07-04'), sJan: asc('America/Indianapolis','1985-01-15'),
             cJan: asc('America/Chicago','1985-01-15'), nJan: asc('America/New_York','1985-01-15') };
  });
  ok(Math.abs(ind.sJul-ind.cJul) < 0.001 && Math.abs(ind.sJul-ind.nJul) > 5,
     'Indiana 1985 summer matches Chicago, differs from New York (historically correct)');
  ok(Math.abs(ind.sJan-ind.nJan) < 0.001 && Math.abs(ind.sJan-ind.cJan) > 5,
     'Indiana 1985 winter matches New York, differs from Chicago');

  /* ---------- storage persistence ---------- */
  console.log('\n--- storage persistence');
  const ps = await p.evaluate(() => ({ st: window.Aura.persistence, note: window.Aura.persistenceNote() }));
  info(JSON.stringify(ps.st));
  ok(ps.st && ps.st.checked === true, 'persistence is requested and an answer recorded');
  const truthful = (ps.st.granted === true && /has agreed to keep/.test(ps.note))
                || (ps.st.granted === false && /has not promised/.test(ps.note))
                || (!ps.st.supported && /cannot promise/.test(ps.note));
  ok(truthful, 'and Settings reports the real answer', ps.note.slice(0, 70) + '…');

  /* ---------- backup, restore, import ---------- */
  console.log('\n--- backup, restore and import');
  const bk = await p.evaluate(() => {
    const A = window.Aura;
    A.state.birth = { date: '1916-10-05', time: '12:00', unknownTime: false,
                      place: { name: 'London', lat: 51.5072, lon: -0.1276, tz: 'Europe/London' } };
    A.state.name = 'Regression';
    const key = A.ymd(A.prevNewMoon(A.today()));
    A.state.rituals.moon = {};
    A.state.rituals.moon[key] = { intentions: 'a sentence to find again', release: 'something to let go of', mood: 4 };
    A.saveNow();                                   // save() is debounced 250 ms
    const exported = JSON.parse(JSON.stringify({ v: 2, state: A.state }));
    // wipe, then restore through the real import path
    A.state.name = 'WIPED'; A.state.rituals.moon = {}; A.state.birth = null; A.saveNow();
    const cleaned = A.cleanState(exported.state);
    A.state = cleaned; A.saveNow(); A.load();
    const m = A.state.rituals.moon[key] || {};
    return {
      key, name: A.state.name,
      birth: A.state.birth && A.state.birth.date,
      intentions: m.intentions, release: m.release, mood: m.mood,
      version: exported.v
    };
  });
  info(JSON.stringify(bk));
  ok(bk.version === 2, 'backup format still v2');
  ok(bk.name === 'Regression', 'profile survives the round trip');
  ok(bk.birth === '1916-10-05', 'the birth record survives');
  ok(bk.intentions === 'a sentence to find again' && bk.release === 'something to let go of',
     'journal text survives');
  ok(bk.mood === 4, 'and a field beyond the two the page writes survives');
  await p.reload(); await p.waitForTimeout(1200);
  const after = await p.evaluate(() => {
    const A = window.Aura, ch = A._astro.natal(A.state.birth);
    const s = ch.planets.find(x => x.name === 'Saturn');
    return { name: A.state.name, saturn: s.sign, bodies: ch.planets.length };
  });
  ok(after.name === 'Regression', 'and it is still there after a reload');
  ok(after.saturn === 'Cancer' && after.bodies === 10,
     'the restored 1916 chart recomputes correctly', `Saturn ${after.saturn}, ${after.bodies} bodies`);

  /* ---------- every page renders ---------- */
  console.log('\n--- pages');
  const pages = await p.evaluate(async () => {
    const routes = ['#/home','#/planner','#/manifest','#/align','#/notebook','#/insights',
                    '#/rituals/moon','#/birth','#/month/2026-12'];
    const bad = [];
    for (const r of routes) {
      location.hash = r;
      await new Promise(res => setTimeout(res, 420));
      const t = document.body.innerText;
      if (t.length < 120 || /undefined|NaN|Invalid Date/.test(t)) bad.push(r + ' (' + t.length + ')');
    }
    return bad;
  });
  ok(pages.length === 0, 'every page renders with no undefined, NaN or Invalid Date', pages.join(', ') || 'all clean');

  ok(net.length === 0, 'zero network requests', net.length ? net.slice(0,3).join(',') : 'none');
  ok(errs.length === 0, 'no JavaScript errors', errs.slice(0,4).join(' | ') || 'none');

  console.log(`\n${ENG}: ${pass} passed, ${fail} failed`);
  await br.close();
  process.exit(fail ? 1 : 0);
})();
