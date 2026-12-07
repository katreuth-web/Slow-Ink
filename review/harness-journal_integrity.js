/* The two issues raised in review:
   1. substring de-duplication must not discard distinct writing
   2. what actually happens to a malformed journal key, end to end */
const pw = require('playwright');
const ENG = process.argv[2] || 'chromium';
const U = 'file:///home/user/Slow-Ink/aura-planner/index.html';
let pass = 0, fail = 0;
const ok = (c, m, x) => { c ? (pass++, console.log('PASS  ' + m)) : (fail++, console.log('FAIL  ' + m)); if (x !== undefined) console.log('      ' + x); };
const info = m => console.log('    ' + m);

const A_TEXT = 'I intend to improve my financial situation.';
const B_TEXT = 'Improve my financial situation.';

(async () => {
  process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
  const br = await pw[ENG].launch(ENG === 'chromium' ? { executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] } : {});
  console.log('ENGINE: ' + ENG + ' ' + br.version() + '\n');
  const p = await (await br.newContext()).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).split('\n')[0]));
  await p.goto(U);
  await p.waitForTimeout(1600);

  /* ================= ISSUE 1 ================= */
  console.log('=== ISSUE 1: substring de-duplication ===\n');

  const src = await p.evaluate(() => {
    const s = (window.Aura.repairMoonKeys || function () {}).toString();
    return { hasOldSubstring: /have\.indexOf\(add\)/.test(s), snippet: (s.match(/parts\.indexOf\([^)]*\)[^;]*/) || [''])[0] };
  });
  ok(!src.hasOldSubstring, 'the old substring test have.indexOf(add) is gone from the shipped code');
  info('the live de-duplication line is: ' + src.snippet);
  info('parts is an Array, so .indexOf is exact whole-entry matching, not a text search');

  // find legacy keys that collide on one lunation
  const keys = await p.evaluate(() => {
    const A = window.Aura;
    const correct = k => { A.state.rituals.moon = { [k]: { intentions: 'probe' } }; A.repairMoonKeys(); return Object.keys(A.state.rituals.moon)[0]; };
    const found = [];
    for (let i = 0; i < 400 && found.length < 3; i++) {
      const d = A.ymd(new Date(2024, 0, 1 + i));
      const t = correct(d);
      if (!found.length) { found.push({ k: d, t: t }); continue; }
      if (t === found[0].t && found.every(f => f.k !== d)) found.push({ k: d, t: t });
    }
    return found;
  });
  info(`legacy keys ${keys.map(x => x.k).join(', ')} all belong to lunation ${keys[0].t}`);

  const run = m => p.evaluate(x => {
    const A = window.Aura;
    A.state.rituals.moon = JSON.parse(JSON.stringify(x));
    A.repairMoonKeys();
    return JSON.parse(JSON.stringify(A.state.rituals.moon));
  }, m);
  const parasOf = (out, key) => String((out[key] || {}).intentions || '').split('\n\n').map(s => s.trim()).filter(Boolean);

  // the exact scenario requested, in both orderings
  for (const [label, first, second] of [['A then B', A_TEXT, B_TEXT], ['B then A', B_TEXT, A_TEXT]]) {
    const out = await run({ [keys[0].k]: { intentions: first }, [keys[1].k]: { intentions: second } });
    const ps = parasOf(out, keys[0].t);
    ok(ps.length === 2 && ps.indexOf(A_TEXT) !== -1 && ps.indexOf(B_TEXT) !== -1,
       `${label}: both distinct entries survive`, JSON.stringify(ps));
  }

  // identical
  const idOut = await run({ [keys[0].k]: { intentions: A_TEXT }, [keys[1].k]: { intentions: A_TEXT } });
  const idPs = parasOf(idOut, keys[0].t);
  ok(idPs.length === 1 && idPs[0] === A_TEXT,
     'word-for-word identical entries collapse to a single copy', JSON.stringify(idPs));

  // identical except for surrounding whitespace -> still one copy
  const wsOut = await run({ [keys[0].k]: { intentions: A_TEXT }, [keys[1].k]: { intentions: '  ' + A_TEXT + '\n ' } });
  ok(parasOf(wsOut, keys[0].t).length === 1,
     'entries differing only by surrounding whitespace also collapse to one');

  // differing by a single character -> both kept
  const oneCharOut = await run({ [keys[0].k]: { intentions: A_TEXT }, [keys[1].k]: { intentions: A_TEXT.replace('.', '!') } });
  ok(parasOf(oneCharOut, keys[0].t).length === 2,
     'entries differing by one character are both kept');

  // three records on one lunation, with a containment pair among them
  const three = {};
  three[keys[0].k] = { intentions: A_TEXT, release: 'let go of fear' };
  three[keys[1].k] = { intentions: B_TEXT, release: 'let go of fear' };
  three[keys[2].k] = { intentions: 'Save consistently.', release: '' };
  const threeOut = await run(three);
  const tPs = parasOf(threeOut, keys[0].t);
  const tRel = String((threeOut[keys[0].t] || {}).release || '').split('\n\n').map(s => s.trim()).filter(Boolean);
  ok(Object.keys(threeOut).length === 1, 'three legacy records collapse onto one lunation', JSON.stringify(Object.keys(threeOut)));
  ok(tPs.length === 3, 'all three distinct intentions survive', JSON.stringify(tPs));
  ok(tRel.length === 1, 'and the release text, identical on two of them, appears once', JSON.stringify(tRel));

  /* ================= ISSUE 2 ================= */
  console.log('\n=== ISSUE 2: malformed journal keys ===\n');

  const BADS = { 'not-a-date': 'shape-invalid', '2024-13-45': 'impossible but shape-valid', '': 'empty key' };

  // (a) retained by the migration?
  const retained = await run({
    'not-a-date': { intentions: 'text under a shape-invalid key' },
    '2024-13-45': { intentions: 'text under an impossible date' },
    '': { intentions: 'text under an empty key' },
    [keys[0].k]: { intentions: 'a perfectly valid entry' }
  });
  info('keys after migration: ' + JSON.stringify(Object.keys(retained)));
  const allTxt = Object.keys(retained).map(k => retained[k].intentions).join(' ~ ');
  ok(['shape-invalid', 'impossible date', 'empty key', 'valid entry'].every(t => allTxt.indexOf(t) !== -1),
     '(a) every malformed entry keeps its text through migration');
  ok(Object.keys(retained).indexOf(keys[0].t) !== -1,
     '(b) the valid entry still migrates correctly alongside them', 'moved to ' + keys[0].t);
  ok(Object.keys(retained).filter(k => k in BADS).length === 3,
     '(c) malformed keys are left exactly as they are, not relabelled as dates');

  // (d) is the text reachable in the journal UI?
  const shown = await p.evaluate(async () => {
    window.Aura.save();
    location.hash = '#/rituals/moon';
    await new Promise(r => setTimeout(r, 800));
    const t = document.body.innerText;
    return {
      visible: ['shape-invalid', 'impossible date', 'empty key', 'valid entry'].filter(x => t.indexOf(x) !== -1),
      invalidDate: /Invalid Date/.test(t), len: t.length
    };
  });
  info(JSON.stringify(shown));
  ok(shown.visible.length === 4, '(d) all four entries are visible to the customer in the journal');
  ok(!shown.invalidDate && shown.len > 400, '    the page renders cleanly, no "Invalid Date"');

  // (e) can a malformed entry be overwritten by normal use?
  const overwrite = await p.evaluate(async () => {
    const A = window.Aura;
    const before = JSON.parse(JSON.stringify(A.state.rituals.moon));
    // the key the page writes to today
    const todayKey = A.ymd(A.prevNewMoon(A.today()));
    A.setPath('rituals.moon.' + todayKey + '.intentions', 'something written today');
    A.save();
    const after = A.state.rituals.moon;
    return {
      todayKey: todayKey,
      todayKeyIsMalformed: todayKey in { 'not-a-date': 1, '2024-13-45': 1, '': 1 },
      malformedUnchanged: ['not-a-date', '2024-13-45', ''].every(k =>
        JSON.stringify(after[k]) === JSON.stringify(before[k])),
      wroteOk: (after[todayKey] || {}).intentions === 'something written today'
    };
  });
  info(JSON.stringify(overwrite));
  ok(!overwrite.todayKeyIsMalformed && overwrite.wroteOk && overwrite.malformedUnchanged,
     '(e) normal writing goes to a valid lunation key and cannot overwrite a malformed one');

  // (f) does a malformed entry survive a backup round-trip?
  const roundTrip = await p.evaluate(() => {
    const A = window.Aura;
    const exported = JSON.parse(JSON.stringify({ v: 2, state: A.state }));
    const cleaned = A.cleanState(exported.state);
    const before = Object.keys(A.state.rituals.moon);
    const after = Object.keys(cleaned.rituals.moon);
    return { before: before, after: after, lost: before.filter(k => after.indexOf(k) === -1) };
  });
  info('keys in the file : ' + JSON.stringify(roundTrip.before));
  info('keys after import: ' + JSON.stringify(roundTrip.after));
  ok(roundTrip.lost.length === 0,
     '(f) a backup round-trip keeps every journal entry',
     roundTrip.lost.length ? 'LOST ON IMPORT: ' + JSON.stringify(roundTrip.lost) : 'nothing lost');

  // (g) extra fields through a backup round-trip
  const fieldTrip = await p.evaluate(() => {
    const A = window.Aura;
    const k = A.ymd(A.prevNewMoon(A.today()));
    A.state.rituals.moon = {}; A.state.rituals.moon[k] = { intentions: 'i', release: 'r', mood: 4, notes: 'n' };
    const cleaned = A.cleanState(JSON.parse(JSON.stringify(A.state)));
    return { kept: Object.keys(cleaned.rituals.moon[k] || {}) };
  });
  ok(fieldTrip.kept.indexOf('mood') !== -1 && fieldTrip.kept.indexOf('notes') !== -1,
     '(g) extra fields on an entry survive a backup round-trip too',
     'kept after import: ' + JSON.stringify(fieldTrip.kept));

  ok(errs.length === 0, 'no JavaScript errors', errs.slice(0, 4).join(' | ') || 'none');
  console.log(`\n${ENG}: ${pass} passed, ${fail} failed`);
  await br.close();
  process.exit(fail ? 1 : 0);
})();

