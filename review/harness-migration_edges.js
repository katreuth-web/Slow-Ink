/* The migration edge cases raised in review:
   substring overlap, identical entries, overlapping-but-distinct, extra fields,
   invalid keys, and what the journal page does with each. */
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

  // Two legacy keys one day apart that the old scheme produced for ONE lunation,
  // so the migration is forced to merge them.
  // Ask the migration itself where a key lands, rather than re-deriving its rule here.
  const pair = await p.evaluate(() => {
    const A = window.Aura;
    const correct = k => {
      A.state.rituals.moon = { [k]: { intentions: 'probe' } };
      A.repairMoonKeys();
      return Object.keys(A.state.rituals.moon)[0];
    };
    for (let i = 0; i < 400; i++) {
      const a = A.ymd(new Date(2024, 0, 1 + i)), b = A.ymd(new Date(2024, 0, 2 + i));
      const ka = correct(a), kb = correct(b);
      if (ka === kb) return { a: a, b: b, target: ka };
    }
    return null;
  });
  info(`legacy keys ${pair.a} and ${pair.b} both belong to the lunation of ${pair.target}`);

  const run = (moonObj) => p.evaluate(m => {
    const A = window.Aura;
    A.state.rituals.moon = JSON.parse(JSON.stringify(m));
    const moved = A.repairMoonKeys();
    return { moved: moved, after: JSON.parse(JSON.stringify(A.state.rituals.moon)) };
  }, moonObj);

  /* ---- 1. substring overlap, BOTH orderings ---- */
  console.log('--- 1. One entry contained inside another');
  const SHORT = 'I want peace';
  const LONG = 'I want peace and quiet in my home';
  for (const [label, first, second] of [['short first', SHORT, LONG], ['long first', LONG, SHORT]]) {
    const r = await run({
      [pair.a]: { intentions: first, release: '' },
      [pair.b]: { intentions: second, release: '' }
    });
    const txt = Object.keys(r.after).map(k => r.after[k].intentions).join(' ~ ');
    const keptShort = txt.indexOf(SHORT) !== -1;
    // the long one must appear in full, and the short one must survive as its own paragraph
    const paras = (r.after[pair.target] || {}).intentions || '';
    const asParagraphs = paras.split('\n\n').map(s => s.trim());
    ok(keptShort && asParagraphs.indexOf(SHORT) !== -1 && asParagraphs.indexOf(LONG) !== -1,
       `${label}: both survive as separate paragraphs`, JSON.stringify(asParagraphs));
  }

  /* ---- 2. word-for-word identical entries ---- */
  console.log('\n--- 2. Identical entries');
  const same = await run({
    [pair.a]: { intentions: 'A steady month', release: 'old worries' },
    [pair.b]: { intentions: 'A steady month', release: 'old worries' }
  });
  const sameOut = same.after[pair.target] || {};
  ok(sameOut.intentions === 'A steady month' && sameOut.release === 'old worries',
     'collapse to one copy, not duplicated', JSON.stringify(sameOut));

  /* ---- 3. overlapping but distinct ---- */
  console.log('\n--- 3. Overlapping but distinct entries');
  const ov = await run({
    [pair.a]: { intentions: 'calling in rest and ease', release: '' },
    [pair.b]: { intentions: 'calling in rest and courage', release: '' }
  });
  const ovParas = ((ov.after[pair.target] || {}).intentions || '').split('\n\n').map(s => s.trim());
  ok(ovParas.length === 2 && ovParas.indexOf('calling in rest and ease') !== -1
     && ovParas.indexOf('calling in rest and courage') !== -1,
     'both kept in full', JSON.stringify(ovParas));

  /* ---- 4. every field survives, not just the two the page writes ---- */
  console.log('\n--- 4. Fields beyond intentions and release');
  const rich = await run({
    [pair.a]: { intentions: 'one', release: 'two', mood: 4, notes: 'a side note', starred: true, tags: ['calm'] },
    [pair.b]: { intentions: 'three', release: '', notes: 'another note', custom: 'x' }
  });
  const rv = rich.after[pair.target] || {};
  info('merged entry: ' + JSON.stringify(rv));
  const fieldsKept = ['intentions', 'release', 'mood', 'notes', 'starred', 'tags', 'custom'].filter(f => f in rv);
  ok(fieldsKept.length === 7, 'every field is carried through', 'kept: ' + fieldsKept.join(', '));
  ok(rv.mood === 4 && rv.starred === true && JSON.stringify(rv.tags) === '["calm"]',
     'non-text values keep their type and value');
  ok((rv.notes || '').indexOf('a side note') !== -1 && (rv.notes || '').indexOf('another note') !== -1,
     'text in an unknown field is merged, not dropped', JSON.stringify(rv.notes));
  ok((rv.intentions || '').indexOf('one') !== -1 && (rv.intentions || '').indexOf('three') !== -1,
     'and the known fields still merge');

  /* ---- 5. invalid keys ---- */
  console.log('\n--- 5. Keys that are not dates');
  const bad = await run({
    'not-a-date': { intentions: 'junk key entry', release: '' },
    '2024-13-45': { intentions: 'impossible date', release: '' },
    '': { intentions: 'empty key', release: '' },
    [pair.a]: { intentions: 'a real one', release: '' }
  });
  const badKeys = Object.keys(bad.after);
  info('keys after migration: ' + JSON.stringify(badKeys));
  const allText = badKeys.map(k => bad.after[k].intentions).join(' ~ ');
  ok(['junk key entry', 'impossible date', 'empty key', 'a real one'].every(t => allText.indexOf(t) !== -1),
     'no writing is lost, whatever the key looked like');
  ok(badKeys.indexOf('not-a-date') !== -1,
     'an unparseable key is left where it is, not filed under a date it does not belong to');

  // and the page must survive them
  const render = await p.evaluate(async () => {
    window.Aura.save();
    location.hash = '#/rituals/moon';
    await new Promise(r => setTimeout(r, 900));
    const t = document.body.innerText;
    return { len: t.length, invalid: /Invalid Date/.test(t), earlier: /Earlier moons/.test(t),
             shows: ['junk key entry', 'impossible date', 'empty key', 'a real one'].filter(x => t.indexOf(x) !== -1) };
  });
  info(JSON.stringify(render));
  ok(render.len > 400 && !render.invalid, 'the journal page still renders, with no "Invalid Date"');
  ok(render.shows.length === 4, 'and every preserved entry is visible to the customer', render.shows.join(' | '));

  /* ---- 6. idempotent on all of the above ---- */
  console.log('\n--- 6. Running it twice');
  const idem = await p.evaluate(() => {
    const before = JSON.stringify(window.Aura.state.rituals.moon);
    const moved = window.Aura.repairMoonKeys();
    return { moved: moved, same: JSON.stringify(window.Aura.state.rituals.moon) === before };
  });
  ok(idem.same && idem.moved === 0, 'second run moves nothing and changes nothing', JSON.stringify(idem));

  /* ---- 7. a realistic already-correct journal is untouched ---- */
  console.log('\n--- 7. A journal that is already correct');
  const good = await p.evaluate(() => {
    const A = window.Aura, m = {};
    let from = new Date(2025, 0, 1);
    for (let i = 0; i < 8; i++) {
      const nm = A.nextMoon(from, false);
      m[A.ymd(nm)] = { intentions: 'cycle ' + i, release: 'release ' + i };
      from = new Date(nm.getTime() + 3600000);
    }
    const before = JSON.stringify(m);
    A.state.rituals.moon = JSON.parse(before);
    const moved = A.repairMoonKeys();
    return { moved: moved, same: JSON.stringify(A.state.rituals.moon) === before, n: Object.keys(m).length };
  });
  ok(good.moved === 0 && good.same, `${good.n} correctly-keyed entries pass through untouched`, JSON.stringify(good));

  ok(errs.length === 0, 'no JavaScript errors anywhere in this run', errs.join(' | ') || 'none');
  console.log(`\n${ENG}: ${pass} passed, ${fail} failed`);
  await br.close();
  process.exit(fail ? 1 : 0);
})();

