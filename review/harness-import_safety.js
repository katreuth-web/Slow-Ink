/* The import filter for moon entries was widened to stop it deleting customer writing.
   A backup file is untrusted, so check the widening did not open anything. */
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
  let alerted = false;
  p.on('dialog', async d => { alerted = true; await d.dismiss(); });
  await p.goto(U);
  await p.waitForTimeout(1600);

  const EVIL_KEY = '<img src=x onerror="window.__pwned=1">';
  const EVIL_TEXT = '<script>window.__pwned2=1<\/script>';

  const res = await p.evaluate(a => {
    const A = window.Aura;
    const hostile = {
      rituals: { moon: {} }
    };
    hostile.rituals.moon[a.key] = { intentions: a.text, release: '' };
    hostile.rituals.moon['__proto__'] = { intentions: 'proto', polluted: 'yes' };
    hostile.rituals.moon['constructor'] = { intentions: 'ctor' };
    hostile.rituals.moon['x'.repeat(200)] = { intentions: 'oversized key' };
    hostile.rituals.moon['2026-01-01'] = {
      intentions: 'z'.repeat(20000),
      release: '',
      nested: { deep: { deeper: 'object value' } },
      fn: '(function(){window.__pwned3=1})()',
      huge: new Array(500).fill('item'),
      __proto__: { bad: 1 }
    };
    let longFieldName = {};
    longFieldName['f'.repeat(100)] = 1;
    Object.assign(hostile.rituals.moon['2026-01-01'], longFieldName);

    const cleaned = A.cleanState(hostile);
    const moon = cleaned.rituals.moon;
    const entry = moon['2026-01-01'] || {};
    return {
      keys: Object.keys(moon),
      protoPolluted: ({}).polluted !== undefined || ({}).bad !== undefined,
      objectProtoIntentions: Object.prototype.intentions !== undefined,
      evilKeyPresent: Object.keys(moon).indexOf(a.key) !== -1,
      oversizedKeyDropped: Object.keys(moon).every(k => k.length <= 64),
      textCapped: (entry.intentions || '').length <= 6000,
      nestedDropped: entry.nested === undefined,
      fnIsString: typeof entry.fn === 'string',
      arrayCapped: Array.isArray(entry.huge) ? entry.huge.length <= 50 : 'not an array',
      longFieldNameDropped: Object.keys(entry).every(f => f.length <= 40),
      fieldCount: Object.keys(entry).length
    };
  }, { key: EVIL_KEY, text: EVIL_TEXT });

  info('keys kept: ' + JSON.stringify(res.keys.map(k => k.length > 30 ? k.slice(0, 30) + '…' : k)));
  ok(!res.protoPolluted && !res.objectProtoIntentions, 'no prototype pollution from __proto__ or constructor keys');
  ok(res.oversizedKeyDropped, 'keys longer than 64 characters are dropped');
  ok(res.textCapped, 'entry text is capped at 6000 characters');
  ok(res.nestedDropped, 'nested objects are not carried through');
  ok(res.fnIsString, 'a field holding code text stays an inert string');
  ok(res.arrayCapped === true, 'arrays are capped at 50 items', String(res.arrayCapped));
  ok(res.longFieldNameDropped, 'field names longer than 40 characters are dropped');
  ok(res.fieldCount <= 26, 'field count per entry is bounded', 'fields: ' + res.fieldCount);

  // A real backup arrives as text through JSON.parse, which turns "__proto__" into a
  // genuine own key. Assigning it would set the journal object's prototype, letting a
  // tampered file shadow lookups for entries that were never saved.
  const proto = await p.evaluate(() => {
    const A = window.Aura;
    const raw = '{"rituals":{"moon":{'
      + '"__proto__":{"intentions":"p","polluted":"YES"},'
      + '"2026-01-01":{"intentions":"ok","__proto__":{"deepPolluted":"YES"},"constructor":{"x":1}}'
      + '}}}';
    const parsed = JSON.parse(raw);
    const cleaned = A.cleanState(parsed);
    const moon = cleaned.rituals.moon;
    return {
      jsonGaveOwnProtoKey: Object.prototype.hasOwnProperty.call(parsed.rituals.moon, '__proto__'),
      keys: Object.keys(moon),
      objectPrototypeClean: ({}).polluted === undefined && ({}).deepPolluted === undefined,
      journalPrototypeClean: Object.getPrototypeOf(moon) === Object.prototype,
      shadowed: moon.polluted !== undefined || moon.intentions !== undefined,
      entryKeys: Object.keys(moon['2026-01-01'] || {}),
      entryPrototypeClean: Object.getPrototypeOf(moon['2026-01-01'] || {}) === Object.prototype
    };
  });
  info(JSON.stringify(proto));
  ok(proto.jsonGaveOwnProtoKey, 'JSON.parse really does hand us a __proto__ key (the case is live)');
  ok(proto.objectPrototypeClean, 'Object.prototype is untouched by a hostile backup');
  ok(proto.journalPrototypeClean, 'the journal object keeps its own prototype');
  ok(!proto.shadowed, 'and no lookup can be shadowed through it');
  ok(proto.keys.indexOf('__proto__') === -1, '__proto__ is never used as an entry key', JSON.stringify(proto.keys));
  ok(proto.entryKeys.indexOf('__proto__') === -1 && proto.entryKeys.indexOf('constructor') === -1,
     'nor as a field name inside an entry', JSON.stringify(proto.entryKeys));
  ok(proto.entryPrototypeClean, 'and an entry keeps its own prototype');

  // now render the hostile key and text in the journal and confirm nothing executes
  const render = await p.evaluate(async a => {
    const A = window.Aura;
    A.state.rituals.moon = {};
    A.state.rituals.moon[a.key] = { intentions: a.text, release: '' };
    A.save();
    location.hash = '#/rituals/moon';
    await new Promise(r => setTimeout(r, 900));
    return {
      pwned: !!(window.__pwned || window.__pwned2 || window.__pwned3),
      injectedImg: !!document.querySelector('img[src="x"]'),
      injectedScript: Array.from(document.querySelectorAll('script')).some(s => /__pwned/.test(s.textContent || '')),
      textVisible: document.body.innerText.indexOf('<script>') !== -1 || document.body.innerText.indexOf('onerror') !== -1,
      len: document.body.innerText.length
    };
  }, { key: EVIL_KEY, text: EVIL_TEXT });
  info(JSON.stringify(render));
  ok(!render.pwned, 'no injected code ran');
  ok(!render.injectedImg && !render.injectedScript, 'the hostile key and text produced no live elements');
  ok(!alerted, 'no dialog was triggered');
  ok(render.len > 300, 'and the page still renders');

  ok(errs.length === 0, 'no JavaScript errors', errs.slice(0, 3).join(' | ') || 'none');
  console.log(`\n${ENG}: ${pass} passed, ${fail} failed`);
  await br.close();
  process.exit(fail ? 1 : 0);
})();

