/* Impossible dates must be rejected, and nothing may crash because of it. */
const pw = require('playwright');
const ENG = process.argv[2] || 'chromium';
const U = 'file:///home/user/Slow-Ink/aura-planner/index.html';
let pass = 0, fail = 0;
const ok = (c, m, x) => { c ? (pass++, console.log('PASS  ' + m)) : (fail++, console.log('FAIL  ' + m)); if (x !== undefined) console.log('      ' + x); };
const info = m => console.log('    ' + m);

(async () => {
  process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
  const br = await pw[ENG].launch(ENG === 'chromium' ? { executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] } : {});
  console.log('ENGINE: ' + ENG + ' ' + br.version() + '\n');
  const p = await (await br.newContext()).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).split('\n')[0]));
  await p.goto(U);
  await p.waitForTimeout(1600);

  /* ---- 1. the parser ---- */
  console.log('--- 1. Impossible dates are rejected');
  const r = await p.evaluate(() => {
    const A = window.Aura;
    const bad = ['2024-13-45', '2024-02-30', '2023-02-29', '2024-00-10', '2024-01-00',
                 '2024-01-32', '2024-04-31', '2024-13-01', 'not-a-date', '', '2024-1-5'];
    const good = ['2024-02-29', '2023-02-28', '2024-12-31', '2024-01-01', '2024-04-30', '2024-11'];
    return {
      rejected: bad.filter(s => A.parseD(s) === null),
      wronglyRejected: good.filter(s => A.parseD(s) === null),
      accepted: good.map(s => { const d = A.parseD(s); return s + '->' + (d ? A.ymd(d) : 'null'); })
    };
  });
  ok(r.rejected.length === 11, 'every impossible or malformed key is rejected',
     'rejected ' + r.rejected.length + ' of 11: ' + r.rejected.join(', '));
  ok(r.wronglyRejected.length === 0, 'real dates still parse, leap days included',
     r.wronglyRejected.length ? 'wrongly rejected: ' + r.wronglyRejected.join(', ') : r.accepted.join('  '));

  /* ---- 2. fmtDay no longer throws on a missing date ---- */
  console.log('\n--- 2. Formatting a missing date');
  const f = await p.evaluate(() => {
    const A = window.Aura, out = {};
    try { out.nullDate = JSON.stringify(A.fmtDay(null)); } catch (e) { out.nullDate = 'THREW: ' + e.message; }
    try { out.badDate = JSON.stringify(A.fmtDay(new Date('nope'))); } catch (e) { out.badDate = 'THREW: ' + e.message; }
    out.realDate = A.fmtDay(A.parseD('2026-03-04'), { month: 'short', day: 'numeric', year: 'numeric' });
    return out;
  });
  info(JSON.stringify(f));
  ok(f.nullDate === '""' && f.badDate === '""', 'returns empty rather than throwing');
  ok(/2026/.test(f.realDate), 'and still formats a real date normally', f.realDate);

  /* ---- 3. the migration now leaves an impossible key alone ---- */
  console.log('\n--- 3. Migration no longer relocates an impossible key');
  const mig = await p.evaluate(() => {
    const A = window.Aura;
    A.state.rituals.moon = { '2024-13-45': { intentions: 'impossible date', release: '' } };
    A.repairMoonKeys();
    const keys = Object.keys(A.state.rituals.moon);
    return { keys: keys, text: keys.map(k => A.state.rituals.moon[k].intentions) };
  });
  info('keys: ' + JSON.stringify(mig.keys));
  ok(mig.keys.length === 1 && mig.keys[0] === '2024-13-45',
     'the key stays put instead of moving to 2025-02-28');
  ok(mig.text[0] === 'impossible date', 'and the writing is untouched');

  /* ---- 4. every page that formats a stored date survives bad data ---- */
  console.log('\n--- 4. Pages that format stored dates');
  const ROUTES = ['#/home', '#/planner', '#/manifest', '#/align', '#/notebook', '#/insights',
                  '#/rituals/moon', '#/rituals/gratitude', '#/rituals/signs', '#/month/2026-12'];
  const baseline = await p.evaluate(async rts => {
    const out = {};
    for (const rt of rts) {
      location.hash = rt;
      await new Promise(res => setTimeout(res, 450));
      out[rt] = document.body.innerText.length;
    }
    return out;
  }, ROUTES);

  const pages = await p.evaluate(async ([rts, _]) => {
    const A = window.Aura, BAD = '2024-13-45';
    // plant an impossible date everywhere a page formats one without a guard
    A.state.rituals.moon[BAD] = { intentions: 'moon entry', release: '' };
    A.state.rituals.gratitude = A.state.rituals.gratitude || {};
    A.state.rituals.gratitude[BAD] = ['a gratitude line'];
    A.state.rituals.signs = (A.state.rituals.signs || []).concat([{ id: A.uid(), text: 'a sign', date: BAD }]);
    const m = { id: A.uid(), title: 'Test', status: 'planted', created: BAD, target: BAD,
                checkins: [{ date: BAD, score: 7, note: 'a check-in' }],
                events: [{ id: A.uid(), kind: 'win', text: 'an event', date: BAD }] };
    A.state.manifests = (A.state.manifests || []).concat([m]);
    A.state.scripts = (A.state.scripts || []).concat([{ id: A.uid(), title: 'A script', body: '', updated: BAD }]);
    A.state.visualise = A.state.visualise || {};
    A.state.visualise.sessions = (A.state.visualise.sessions || []).concat([{ date: BAD, mins: 10, note: 'a session' }]);
    A.save();

    const out = [];
    for (const rt of rts) {
      location.hash = rt;
      await new Promise(res => setTimeout(res, 450));
      const t = document.body.innerText;
      out.push({ route: rt, len: t.length, invalid: /Invalid Date/.test(t), nan: /NaN|undefined/.test(t) });
    }
    return out;
  }, [ROUTES, 0]);
  pages.forEach(x => info(x.route.padEnd(22) + String(baseline[x.route]).padStart(6) + ' ->' +
    String(x.len).padStart(6) + ' chars  InvalidDate:' + x.invalid + '  NaN/undefined:' + x.nan));
  const blank = pages.filter(x => x.len < baseline[x.route] * 0.9);
  const nasty = pages.filter(x => x.invalid || x.nan);
  ok(blank.length === 0, 'no page loses content because of the bad data',
     blank.map(x => x.route + ' ' + baseline[x.route] + '->' + x.len).join(', ') || 'all at or above baseline');
  ok(nasty.length === 0, 'and none shows "Invalid Date", NaN or undefined',
     nasty.map(x => x.route).join(', ') || 'all clean');

  // the planted writing must still be reachable, not silently swallowed
  const visible = await p.evaluate(async () => {
    location.hash = '#/rituals/moon';
    await new Promise(r => setTimeout(r, 700));
    return document.body.innerText.indexOf('moon entry') !== -1;
  });
  ok(visible, 'the journal entry under the impossible key is still shown to the customer');

  ok(errs.length === 0, 'no JavaScript errors', errs.slice(0, 4).join(' | ') || 'none');
  console.log(`\n${ENG}: ${pass} passed, ${fail} failed`);
  await br.close();
  process.exit(fail ? 1 : 0);
})();
