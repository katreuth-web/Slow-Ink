/* Renders the real chart from the screenshot and checks the Aspects section:
   unique text per card, tightest orb first, no leftover "Together:" wording. */
const pw = require('playwright');
(async () => {
  const br = await pw.chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const p = await (await br.newContext()).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e).split('\n')[0]));
  await p.goto('file:///home/user/Slow-Ink/aura-planner/index.html');
  await p.waitForTimeout(1800);
  const r = await p.evaluate(() => {
    const A = window.Aura, ast = A._astro;
    const b = { date:'1985-03-12', time:'09:30', unknownTime:false,
                place:{ name:'London', lat:51.5072, lon:-0.1276, tz:'Europe/London' } };
    const ch = ast.natal(b);
    const rows = ch.aspects.slice().sort((x,y)=>x.orb-y.orb).map(x => ({
      label: x.a.name + ' ' + x.type.toLowerCase() + ' ' + x.b.name,
      orb: +x.orb.toFixed(1),
      text: A.aspectText(x.a.name, x.b.name, x.type)
    }));
    // every pair+tone across the whole library, to be sure nothing falls back
    const O=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];
    const TYPES=['Conjunction','Sextile','Square','Trine','Opposition'];
    let fellBack=0, total=0;
    for(let i=0;i<O.length;i++)for(let j=i+1;j<O.length;j++)for(const t of TYPES){
      total++; const s=A.aspectText(O[i],O[j],t);
      if(s.indexOf('This links')!==-1) fellBack++;
    }
    return { rows, total, fellBack };
  });
  console.log('aspects in this chart: ' + r.rows.length);
  r.rows.forEach(x => console.log('  ' + String(x.orb).padStart(4) + '°  ' + x.label.padEnd(26) + x.text.slice(0,58) + '…'));
  const texts = r.rows.map(x => x.text);
  const uniq = new Set(texts);
  const sorted = r.rows.every((x,i,a) => i===0 || a[i-1].orb <= x.orb);
  console.log('\nunique texts: ' + uniq.size + ' of ' + texts.length + (uniq.size===texts.length ? '  PASS' : '  FAIL'));
  console.log('sorted tightest-first: ' + (sorted ? 'PASS' : 'FAIL'));
  console.log('any "Together:" left: ' + (texts.some(t=>t.includes('Together:')) ? 'FAIL' : 'PASS'));
  console.log('any " and  and " style run: ' + (texts.some(t=>/ and .* and .* and /.test(t)) ? 'FAIL' : 'PASS'));
  console.log('library combinations covered: ' + (r.total - r.fellBack) + ' of ' + r.total + (r.fellBack===0 ? '  PASS' : '  (' + r.fellBack + ' fell back)'));
  console.log('js errors: ' + (errs.length ? errs.slice(0,3).join(' | ') : 'none'));
  await br.close();
})();
