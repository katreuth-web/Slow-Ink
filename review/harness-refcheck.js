const pw = require('playwright');
const U = 'file:///home/user/Slow-Ink/aura-planner/index.html';
const CASES = [
  ['London 1985', '1985-03-12','09:30',{name:'London',lat:51.5072,lon:-0.1276,tz:'Europe/London'}],
  ['Tromso 1985', '1985-03-12','09:30',{name:'Tromso',lat:69.6496,lon:18.956,tz:'Europe/Oslo'}],
  ['London 1916', '1916-10-05','12:00',{name:'London',lat:51.5072,lon:-0.1276,tz:'Europe/London'}]
];
(async () => {
  const br = await pw.chromium.launch({ executablePath:'/opt/pw-browsers/chromium', args:['--no-sandbox'] });
  const p = await (await br.newContext()).newPage();
  await p.goto(U); await p.waitForTimeout(1800);
  const out = await p.evaluate((cases) => {
    const ast = window.Aura._astro;
    const dms = v => { const d=Math.floor(v%30), m=Math.floor(((v%30)-d)*60); return d+'°'+String(m).padStart(2,'0')+'′'; };
    return cases.map(([label,date,time,place]) => {
      const ch = ast.natal({date,time,unknownTime:false,place});
      const n = ast.notes();
      const pick = nm => { const x = ch.planets.find(q=>q.name===nm); return x ? nm+' '+x.sign+' '+dms(x.lon)+' · house '+x.house+(x.retro?' · retrograde':'') : nm+' MISSING'; };
      return { label,
        asc: ch.asc.sign+' '+dms(ch.asc.lon), mc: ch.mc.sign+' '+dms(ch.mc.lon),
        houses: n.houseFallback ? 'Equal houses' : 'Placidus houses',
        h1: ch.cusps[1] !== undefined ? (()=>{const s=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];return s[Math.floor(((ch.cusps[1]%360)+360)%360/30)]+' '+dms(ch.cusps[1])})() : '',
        h10: (()=>{const s=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];return s[Math.floor(((ch.cusps[10]%360)+360)%360/30)]+' '+dms(ch.cusps[10])})(),
        sun: pick('Sun'), moon: pick('Moon'), saturn: pick('Saturn'), pluto: pick('Pluto'),
        bodies: ch.planets.length };
    });
  }, CASES);
  out.forEach(r => { console.log('--- '+r.label); Object.entries(r).forEach(([k,v])=>{ if(k!=='label') console.log('    '+k.padEnd(8)+' '+v); }); });
  // december 2026 markers
  const marks = await p.evaluate(() => {
    const A = window.Aura, out=[];
    for (let d=1; d<=31; d++) { const e = A.moonEventOn(new Date(2026,11,d)); if (e) out.push(d+':'+e); }
    return out;
  });
  console.log('--- December 2026 markers: ' + marks.join('  '));
  await br.close();
})();
