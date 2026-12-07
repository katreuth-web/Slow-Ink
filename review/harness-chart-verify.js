/* Verifies the parts of the chart that are not planetary positions:
   angles, house cusps, aspects, retrograde flags, and - the question asked in review -
   whether the chart shown to the customer uses the same placements the interpretation
   text is chosen from. */
const pw = require('playwright');
const ENG = process.argv[2] || 'chromium';
const fs = require('fs');
const S = '/tmp/claude-0/-home-user-Slow-Ink/13e99d9a-dcb4-5949-94a1-9c8982c0fad1/scratchpad/';
const U = 'file:///home/user/Slow-Ink/aura-planner/index.html';
let pass = 0, fail = 0;
const ok = (c, m, x) => { c ? (pass++, console.log('PASS  ' + m)) : (fail++, console.log('FAIL  ' + m)); if (x !== undefined) console.log('      ' + x); };
const info = m => console.log('    ' + m);

const PLACES = [
  ['London',   51.5072,  -0.1276, 'Europe/London'],
  ['Sydney',  -33.8688, 151.2093, 'Australia/Sydney'],
  ['Quito',    -0.1807, -78.4678, 'America/Bogota'],
  ['Reykjavik',64.1466, -21.9426, 'Atlantic/Reykjavik'],
  ['Anchorage',61.2181,-149.9003, 'America/Anchorage']
];
const WHEN = ['1947-02-03T04:15', '1968-11-21T19:40', '1985-03-12T09:30',
              '1999-07-07T23:05', '2011-05-19T11:11', '2026-01-30T06:45'];

(async () => {
  const br = await pw[ENG].launch(ENG === 'chromium' ? { executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] } : {});
  console.log('ENGINE: ' + ENG + ' ' + br.version() + '\n');
  const p = await (await br.newContext()).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).split('\n')[0]));
  await p.goto(U);
  await p.waitForTimeout(1800);

  /* ---------- structural checks over many charts ---------- */
  const r = await p.evaluate(([places, whens]) => {
    const A = window.Aura, ast = A._astro;
    const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio',
                   'Sagittarius','Capricorn','Aquarius','Pisces'];
    const ASPECTS = [['Conjunction',0,8],['Sextile',60,5],['Square',90,7],['Trine',120,7],['Opposition',180,8]];
    const out = { n: 0, bad: [] };
    const push = (tag, detail) => out.bad.push(tag + ': ' + detail);

    places.forEach(function (pl) {
      whens.forEach(function (w) {
        const b = { date: w.slice(0, 10), time: w.slice(11, 16), unknownTime: false,
                    place: { name: pl[0], lat: pl[1], lon: pl[2], tz: pl[3] } };
        const ch = ast.natal(b);
        const notes = ast.notes();
        const id = pl[0] + ' ' + w;
        out.n++;

        // --- house cusps form a proper ring
        let sum = 0, minGap = 360;
        for (let h = 1; h <= 12; h++) {
          const nxt = h === 12 ? ch.cusps[1] : ch.cusps[h + 1];
          let g = (nxt - ch.cusps[h] + 360) % 360;
          sum += g; if (g < minGap) minGap = g;
        }
        if (Math.abs(sum - 360) > 0.5) push(id, 'cusp ring sums to ' + sum.toFixed(2));
        if (minGap < 0.5) push(id, 'collapsed cusp, smallest gap ' + minGap.toFixed(3));

        // --- cusp 1 is the Ascendant, always
        if (Math.abs(((ch.cusps[1] - ch.asc.lon + 180) % 360 + 360) % 360 - 180) > 1e-6)
          push(id, 'cusp 1 is not the Ascendant');

        // --- under Placidus, cusp 10 is the Midheaven; under the fallback it must not be forced to be
        const d10 = Math.abs(((ch.cusps[10] - ch.mc.lon + 180) % 360 + 360) % 360 - 180);
        if (!notes.houseFallback && d10 > 1e-6) push(id, 'Placidus: cusp 10 is not the MC (' + d10.toFixed(4) + ')');

        // --- opposite cusps are 180 degrees apart
        for (let h = 1; h <= 6; h++) {
          const opp = Math.abs(((ch.cusps[h] - ch.cusps[h + 6] + 360) % 360) - 180);
          if (opp > 0.01) push(id, 'cusp ' + h + ' and ' + (h + 6) + ' are ' + opp.toFixed(3) + ' off opposite');
        }

        // --- every planet's house actually contains its longitude
        ch.planets.forEach(function (x) {
          const lo = ch.cusps[x.house];
          const hi = ch.cusps[x.house === 12 ? 1 : x.house + 1];
          const span = (hi - lo + 360) % 360;
          const off = (x.lon - lo + 360) % 360;
          if (off > span + 1e-6) push(id, x.name + ' says house ' + x.house + ' but sits outside it');
          // --- sign and degree agree with the longitude
          const wantSign = SIGNS[Math.floor(((x.lon % 360) + 360) % 360 / 30)];
          if (x.sign !== wantSign) push(id, x.name + ' sign ' + x.sign + ' but longitude says ' + wantSign);
          if (Math.abs(x.deg - (((x.lon % 360) + 360) % 360) % 30) > 1e-6) push(id, x.name + ' degree does not match longitude');
        });

        // --- aspects: recompute from the longitudes the chart reports
        const want = [];
        for (let i = 0; i < ch.planets.length; i++) {
          for (let j = i + 1; j < ch.planets.length; j++) {
            let sep = Math.abs(ch.planets[i].lon - ch.planets[j].lon) % 360;
            if (sep > 180) sep = 360 - sep;
            let best = null;
            ASPECTS.forEach(function (a) {
              const orb = Math.abs(sep - a[1]);
              if (orb <= a[2] && (!best || orb < best.orb)) best = { type: a[0], orb: orb };
            });
            if (best) want.push(ch.planets[i].name + '|' + ch.planets[j].name + '|' + best.type + '|' + best.orb.toFixed(4));
          }
        }
        const got = ch.aspects.map(x => x.a.name + '|' + x.b.name + '|' + x.type + '|' + x.orb.toFixed(4));
        const missing = want.filter(x => got.indexOf(x) === -1);
        const extra = got.filter(x => want.indexOf(x) === -1);
        if (missing.length) push(id, 'aspects missing: ' + missing.join(', '));
        if (extra.length) push(id, 'aspects not justified: ' + extra.join(', '));

        // --- retrograde: recompute from motion across the day
        const utc = ast.localToUtc(b.date, b.time, b.place.tz);
        ch.planets.forEach(function (x) {
          const before = ast.pos(x.name, new Date(utc - 43200000)).lon;
          const after = ast.pos(x.name, new Date(utc + 43200000)).lon;
          let move = ((after - before + 540) % 360) - 180;
          const shouldBeRetro = move < 0;
          if (x.name === 'Sun' || x.name === 'Moon') {
            if (x.retro) push(id, x.name + ' must never be retrograde');
          } else if (Math.abs(move) > 0.002 && x.retro !== shouldBeRetro) {
            push(id, x.name + ' retro=' + x.retro + ' but moved ' + move.toFixed(5) + ' deg/day');
          }
        });
      });
    });
    return out;
  }, [PLACES, WHEN]);

  info(`${r.n} charts examined across ${PLACES.length} places and ${WHEN.length} moments`);
  ok(r.bad.length === 0, 'cusps, angles, signs, houses, aspects and retrograde all self-consistent',
     r.bad.length ? r.bad.slice(0, 6).join('  |  ') : 'no discrepancies');

  /* ---------- angles against an independent implementation ---------- */
  const angles = await p.evaluate(([places, whens]) => {
    const ast = window.Aura._astro, out = [];
    places.forEach(pl => whens.forEach(w => {
      const b = { date: w.slice(0, 10), time: w.slice(11, 16), unknownTime: false,
                  place: { name: pl[0], lat: pl[1], lon: pl[2], tz: pl[3] } };
      const ch = ast.natal(b);
      out.push({ place: pl[0], lat: pl[1], lon: pl[2], utc: ast.localToUtc(b.date, b.time, b.place.tz),
                 asc: +ch.asc.lon.toFixed(6), mc: +ch.mc.lon.toFixed(6),
                 fallback: ast.notes().houseFallback });
    }));
    return out;
  }, [PLACES, WHEN]);
  fs.writeFileSync(S + 'angles.json', JSON.stringify(angles));
  info('angles written for independent checking: ' + angles.length + ' charts');

  /* ---------- what the customer sees matches what the text is chosen from ---------- */
  const seen = await p.evaluate(async () => {
    const A = window.Aura, ast = A._astro;
    const b = { date: '1985-03-12', time: '09:30', unknownTime: false,
                place: { name: 'London', lat: 51.5072, lon: -0.1276, tz: 'Europe/London' } };
    A.state.birth = b; A.save();
    location.hash = '#/birth';
    await new Promise(r => setTimeout(r, 900));
    const ch = ast.natal(b);
    const text = document.body.innerText;
    const rows = [];
    const lines = text.split('\n');
    ch.planets.forEach(function (x) {
      // every line the customer reads for this body (the Sun and Moon also head a large card)
      const mine = lines.filter(l => l.indexOf(x.name + ' in ') === 0);
      // Sun and Moon take their reading from astroText; Mercury..Pluto from astroPlacement
      const interp = x.name === 'Sun' ? A.astroText.sun[x.sign]
                   : x.name === 'Moon' ? A.astroText.moon[x.sign]
                   : (A.astroPlacement[x.name] || {})[x.sign];
      rows.push({
        name: x.name, sign: x.sign, house: x.house,
        line: mine.length ? mine[mine.length - 1] : null,
        lineHasSign: mine.some(l => l.indexOf(x.sign) !== -1),
        lineHasHouse: mine.some(l => new RegExp('house ' + x.house + '(\\D|$)').test(l)),
        interpPresent: typeof interp === 'string' && interp.length > 10,
        interpShown: typeof interp === 'string' && text.indexOf(interp) !== -1
      });
    });
    // the Rising sign is an angle, not a body, and has its own reading
    const risingText = A.astroText.rising[ch.asc.sign];
    rows.push({
      name: 'Rising', sign: ch.asc.sign, house: 1,
      line: lines.find(l => l.indexOf('Rising in ') === 0) || null,
      lineHasSign: lines.some(l => l.indexOf('Rising in ' + ch.asc.sign) === 0),
      lineHasHouse: true,
      interpPresent: typeof risingText === 'string' && risingText.length > 10,
      interpShown: typeof risingText === 'string' && text.indexOf(risingText) !== -1
    });
    return rows;
  });
  const noLine = seen.filter(x => !x.line);
  const signMismatch = seen.filter(x => !x.lineHasSign);
  const houseMismatch = seen.filter(x => !x.lineHasHouse);
  const noInterp = seen.filter(x => !x.interpPresent);
  const interpNotShown = seen.filter(x => !x.interpShown);
  info('bodies checked on the rendered page: ' + seen.length);
  seen.slice(0, 3).forEach(x => info('  ' + x.line));
  ok(noLine.length === 0, 'every calculated body appears on the page', noLine.map(x => x.name).join(',') || 'all ' + seen.length);
  ok(signMismatch.length === 0, 'the sign shown is the sign that was calculated',
     signMismatch.map(x => x.name).join(',') || 'all match');
  ok(houseMismatch.length === 0, 'the house shown is the house that was calculated',
     houseMismatch.map(x => x.name).join(',') || 'all match');
  ok(noInterp.length === 0, 'every calculated placement has interpretation text',
     noInterp.map(x => x.name + '/' + x.sign).join(',') || 'all present');
  ok(interpNotShown.length === 0,
     'the interpretation on the page is the one selected by the calculated sign',
     interpNotShown.map(x => x.name).join(',') || 'all ' + seen.length + ' match');

  ok(errs.length === 0, 'no JavaScript errors', errs.slice(0, 3).join(' | ') || 'none');
  console.log(`\n${pass} passed, ${fail} failed`);
  await br.close();
  process.exit(fail ? 1 : 0);
})();
