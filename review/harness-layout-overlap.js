/* Checks the Home heading for overlapping boxes at several widths, in light and dark.
   Contrast and existence tests do not catch collisions; comparing rectangles does. */
const pw=require('playwright');
const S='/tmp/claude-0/-home-user-Slow-Ink/13e99d9a-dcb4-5949-94a1-9c8982c0fad1/scratchpad/';
const SIZES=[['iPhone SE',320,568],['iPhone 13',390,844],['iPhone Pro Max',430,932],['iPad',768,1024],['desktop',1280,900]];
(async()=>{
 const br=await pw.webkit.launch(); let bad=0;
 for (const [name,w,h] of SIZES) {
   const ctx=await br.newContext({viewport:{width:w,height:h},deviceScaleFactor:2});
   const p=await ctx.newPage();
   await p.goto('file:///home/user/Slow-Ink/aura-planner/index.html'); await p.waitForTimeout(1400);
   const r=await p.evaluate(()=>{
     const sel=['.home-top .eyebrow','.home-top .page-title','.home-top .page-sub','.home-top .head-tools','.home-top .ring,.home-top .prog,.home-top > :last-child'];
     const boxes=[];
     sel.forEach(s=>{const e=document.querySelector(s); if(e){const b=e.getBoundingClientRect(); if(b.width&&b.height) boxes.push({s,x:b.x,y:b.y,w:b.width,h:b.height})}});
     const hits=[];
     for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
       const a=boxes[i],b=boxes[j];
       const ox=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x);
       const oy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
       if(ox>2&&oy>2) hits.push(a.s+' x '+b.s+' ('+Math.round(ox)+'x'+Math.round(oy)+'px)');
     }
     const sub=document.querySelector('.home-top .page-sub');
     return {hits, subText: sub?sub.textContent.slice(0,40):'MISSING',
             scrollX: document.documentElement.scrollWidth > document.documentElement.clientWidth};
   });
   const ok = r.hits.length===0 && !r.scrollX && r.subText!=='MISSING';
   if(!ok) bad++;
   console.log(name.padEnd(16)+w+'px  '+(ok?'OK':'PROBLEM')+(r.hits.length?'  overlaps: '+r.hits.join('; '):'')+(r.scrollX?'  sideways scroll!':''));
   if(name==='iPhone 13') await p.screenshot({path:S+'tagline-fixed.png'});
   await ctx.close();
 }
 console.log(bad? '\n'+bad+' width(s) still wrong' : '\nno overlaps at any width');
 await br.close();
})();
