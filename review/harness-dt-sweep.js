const fs=require('fs');
const AE=require('/home/user/Slow-Ink/aura-planner/vendor/astronomy.browser.min.js');
const S='/tmp/claude-0/-home-user-Slow-Ink/13e99d9a-dcb4-5949-94a1-9c8982c0fad1/scratchpad/';
const D2R=Math.PI/180,R2D=180/Math.PI,EPS0=23.4392911*D2R,MU=8.997011546044e-10;
const norm=x=>((x%360)+360)%360;
const sepd=(a,b)=>{const d=Math.abs(norm(a)-norm(b))%360;return d>180?360-d:d;};
const ecl=v=>[v.x,v.y*Math.cos(EPS0)+v.z*Math.sin(EPS0),-v.y*Math.sin(EPS0)+v.z*Math.cos(EPS0)];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const mag=a=>Math.sqrt(dot(a,a));
function apo(t,dt,rich){
  const r=ecl(AE.GeoMoon(t));
  const d1=(h)=>{const a=ecl(AE.GeoMoon(t.AddDays(-h))),b=ecl(AE.GeoMoon(t.AddDays(h)));
    return [(b[0]-a[0])/(2*h),(b[1]-a[1])/(2*h),(b[2]-a[2])/(2*h)];};
  let v=d1(dt);
  if(rich){const v2=d1(dt/2);v=[ (4*v2[0]-v[0])/3,(4*v2[1]-v[1])/3,(4*v2[2]-v[2])/3 ];}
  const h=cross(r,v),rm=mag(r),vxh=cross(v,h);
  const e=[vxh[0]/MU-r[0]/rm,vxh[1]/MU-r[1]/rm,vxh[2]/MU-r[2]/rm];
  return norm(Math.atan2(e[1],e[0])*R2D+180);
}
function atTT(jd){let ut=jd-2451545.0;for(let i=0;i<4;i++){ut+=(jd-2451545.0)-AE.MakeTime(ut).tt;}return AE.MakeTime(ut);}
const txt=fs.readFileSync(S+'hz/moon_elements.txt','utf8').split('$$SOE')[1].split('$$EOE')[0].split('\n');
const rows=[];
for(let i=0;i<txt.length;i++){const h=txt[i].match(/^(\d+\.\d+)\s+=\s+A\.D\./);if(!h)continue;
  const blob=txt.slice(i,i+5).join(' ');const g=k=>{const m=blob.match(new RegExp(k+'\\s*=\\s*([-\\d.E+]+)'));return m?parseFloat(m[1]):null;};
  rows.push({jd:parseFloat(h[1]),IN:g('IN'),OM:g('OM'),W:g('W ')});}
const hzApo=e=>{const u=(e.W+180)*D2R,i=e.IN*D2R;return norm(e.OM+Math.atan2(Math.sin(u)*Math.cos(i),Math.cos(u))*R2D);};
console.log('step(d)  Richardson   worst apogee error (arcsec)');
for(const [dt,rich] of [[0.02,false],[0.005,false],[0.001,false],[0.02,true],[0.005,true]]){
  let w=0;rows.forEach(e=>{w=Math.max(w,sepd(apo(atTT(e.jd),dt,rich),hzApo(e))*3600);});
  console.log(String(dt).padEnd(9)+String(rich).padEnd(13)+w.toFixed(1));
}
