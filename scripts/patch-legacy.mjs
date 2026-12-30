#!/usr/bin/env node
/**
 * Asta City legacy-engine patch pipeline.
 * Input : legacy/kota-madani-original.html (supplied file, kept verbatim)
 * Output: public/legacy.html (Asta City legacy engine, preserved)
 * Every replacement is asserted; a missing pattern fails the build loudly
 * instead of silently shipping the old city.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let html = readFileSync(join(root, 'legacy/kota-madani-original.html'), 'utf8');
const enhance = readFileSync(join(root, 'enhance.js'), 'utf8');
const life = readFileSync(join(root, 'life.js'), 'utf8');

function patch(name, from, to, count = 1) {
  const found = html.split(from).length - 1;
  if (found !== count) throw new Error(`patch "${name}": expected ${count}, found ${found}: ${from.slice(0, 90)}`);
  html = html.split(from).join(to);
  console.log(`  ok ${name}`);
}
function patchAll(name, from, to) {
  const found = html.split(from).length - 1;
  if (!found) throw new Error(`patch "${name}": not found: ${from.slice(0, 90)}`);
  html = html.split(from).join(to);
  console.log(`  ok ${name} x${found}`);
}

console.log('Asta City legacy patch:');
/* 1. Rename Kota Madani -> Asta City everywhere (header, signs, map, status) */
patch('title', '<title>Kota Dalam Tembok • Jelajah 3D</title>', '<title>Asta City • Jelajah 3D</title>');
patchAll('rename Madani->Asta', 'Madani', 'Asta');
patch('header name', '<span>Kota Asta<small', '<span>Asta City<small');
patch('fallback h2', '<h2>Kota Asta</h2>', '<h2>Asta City</h2>');
patch('denah alt', 'alt="Denah Kota Asta"', 'alt="Denah Asta City"');

/* 2. Ground: cut the canal trench (inner disc r<586, outer ring r>622).
      Original solid disc would cover water lowered to -5 m. */
patch('ground trench cut',
  'je(9748336,0,-.54,0,2500,1,tl);',
  'je(9748336,0,-.54,0,586,1,tl);xs(1561,1878,9748336,-.04);');

/* 3. Canal water surface exactly -5.0 m below road/ground (was +0.10..+0.16) */
patch('canal water -5m',
  'xs(604,36,14600350,.1);xs(604,28,3583934,.14);xs(604,24,1212315,.16);',
  'xs(604,36,3362365,-5.45);xs(604,34,483187,-5.12);xs(604,30,686745,-5.04);xs(604,26,1212315,-5);');
patch('canal sparkle -4.93m',
  'ne(7456975,t*H(e),.18,t*W(e),2+i%6,.02,.18,e)',
  'ne(7456975,t*H(e),-4.93,t*W(e),2+i%6,.02,.18,e)');

/* 4. Bridges FLAT at road level (deck top ~0.08 m, slope 0, no ramps).
      Was: deck y=5.1 + rotated ramp boxes climbing from both banks. */
patch('bridges flat',
  'for(let i=0;i<32;i++){let e=i*Ce/16,t=i%8?12:22;ne(9930608,604*H(e),5.1,604*W(e),t,1.2,32,e),ne(er,604*H(e),5.78,604*W(e),t-.8,.2,32,e);for(let n of[-1,1]){let A=new cn(t,1,10.7).rotateX(n*.56);ze(A,11443847,(604+n*20)*H(e),2.65,(604+n*20)*W(e),1,1,1,e),ne(Le,604*H(e)+n*t*.48*W(e),6.2,604*W(e)-n*t*.48*H(e),.42,1.4,32,e);for(let r of[-14,14])ne(9142898,(604+r)*H(e)+n*t*.37*W(e),2.5,(604+r)*W(e)-n*t*.37*H(e),1,5,2,e)}}',
  'for(let i=0;i<32;i++){let e=i*Ce/16,t=i%8?12:22;ne(9930608,604*H(e),-.32,604*W(e),t,.75,42,e),ne(er,604*H(e),.06,604*W(e),t-.8,.04,42,e);for(let n of[-1,1]){ne(Le,604*H(e)+n*t*.48*W(e),.62,604*W(e)-n*t*.48*H(e),.42,1.05,42,e);ne(Ft,604*H(e)+n*t*.5*W(e),-.78,604*W(e)-n*t*.5*H(e),.3,.9,42,e)}for(let r of[-17,17])ne(9142898,(604+r)*H(e),-3.05,(604+r)*W(e),t,4.7,2.2,e)}');

/* 5. Boat floats on the lowered water; camera rides 2.55 m above it */
patch('boat on -5m water', 'hA.position.set(Je,0,Ke)', 'hA.position.set(Je,-5,Ke)');
/* eye 1.5 m above boat deck (-4.5 m) */
patch('boat camera eye 1.5m', 'Lt.position.set(Je,2.15,Ke)', 'Lt.position.set(Je,-3,Ke)');

/* 6. Walking over a bridge no longer climbs (was +5.85 m hump) */
patch('walk flat over canal',
  'f=u<25?Math.max(0,Math.min(.72,(17-u)*.23)):Math.max(0,Math.min(5.85,(25-Math.abs(u-604))*.64))',
  'f=u<25?Math.max(0,Math.min(.72,(17-u)*.23)):0');


/* 6b. HUMAN MOVEMENT: eye height exactly 1.5 m, normal walking speed.
       Was: eye 2.5 m, speed 11-78 m/s (superhuman), boat 63 m/s.
       Now: walk 1.4 m/s (5 km/h), Shift run 3.2 m/s, smooth acceleration,
       subtle head-bob, diagonal normalized, boat tour 2.5 m/s. */
patch('eye height init 1.5m', 'Cs=!1,ln=2.5,ep=0', 'Cs=!1,ln=1.5,ep=0');
patch('eye height reset 1.5m',
  'function gA(i){Ar=hA.visible=!1,Cs=!1,ln=2.5,',
  'function gA(i){Ar=hA.visible=!1,Cs=!1,ln=1.5,window.__gait&&(window.__gait.vx=window.__gait.vz=window.__gait.bob=0),window.__boatV=0,');
patch('eye height pin pitch', 'It=ln!==2.5?0:', 'It=ln!==1.5?0:');
patch('eye height status check', 'ln===2.5&&Math.hypot(Je,Ke)>29', 'ln===1.5&&Math.hypot(Je,Ke)>29');
patch('mosque eye 1.5m + head bob',
  'Lt.position.set(Je,(u<25?1.55:ln)+jo(Je,Ke)+f,Ke)',
  'Lt.position.set(Je,(u<25?1.5:ln)+jo(Je,Ke)+f+(window.__gait?window.__gait.bob:0),Ke)');
patch('human gait movement',
  '},A=((Zt.w||Zt.arrowup||0)-(Zt.s||Zt.arrowdown||0))*e*(ln!==2.5?7:Math.hypot(Je,Ke)>477?78:Math.hypot(Je,Ke)>130?27:11),r=((Zt.d||Zt.arrowright||0)-(Zt.a||Zt.arrowleft||0))*e*(ln!==2.5?7:Math.hypot(Je,Ke)>477?78:Math.hypot(Je,Ke)>130?27:11);wi(Je,Ke)<1.05&&(A*=.38,r*=.38),Math.hypot(Je,Ke)<26&&(A*=.32,r*=.32),Math.abs(Math.hypot(Je,Ke)-604)<30&&(A*=.28,r*=.28);let a=Je-A*H(gt)+r*W(gt),o=Ke-A*W(gt)-r*H(gt),l=Math.hypot(Je,Ke),c=Math.atan2(Je,Ke);if(ln===2.5&&',
  '},A=0,r=0;{let __f=(Zt.w||Zt.arrowup||0)-(Zt.s||Zt.arrowdown||0),__s=(Zt.d||Zt.arrowright||0)-(Zt.a||Zt.arrowleft||0),__m=Math.hypot(__f,__s),__sp=Zt.shift?3.2:1.4;wi(Je,Ke)<1.05&&(__sp*=.55);Math.hypot(Je,Ke)<26&&(__sp*=.75);let __tx=__m?__sp*(__f/__m*-H(gt)+__s/__m*W(gt)):0,__tz=__m?__sp*(__f/__m*-W(gt)-__s/__m*H(gt)):0,__g=window.__gait=window.__gait||{vx:0,vz:0,phase:0,bob:0,dx:0,dz:0},__dvx=__tx-__g.vx,__dvz=__tz-__g.vz,__dvm=Math.hypot(__dvx,__dvz),__acc=(__m?2.4:3.2)*e;if(__dvm>__acc){__dvx*=__acc/__dvm;__dvz*=__acc/__dvm}__g.vx+=__dvx;__g.vz+=__dvz;__g.dx=__g.vx*e;__g.dz=__g.vz*e;let __dist=Math.hypot(__g.dx,__g.dz),__speed=e?__dist/e:0;__g.phase+=__dist*4.19;__g.bob=__speed>.15?Math.sin(__g.phase*2)*.022*Math.min(1,__speed/1.4):__g.bob*.8;A=-__g.dx*H(gt)-__g.dz*W(gt);r=__g.dx*W(gt)-__g.dz*H(gt);Math.abs(r)<1e-4&&(r=0);Math.abs(A)<1e-4&&(A=0)}let a=Je+window.__gait.dx,o=Ke+window.__gait.dz,l=Math.hypot(Je,Ke),c=Math.atan2(Je,Ke);if(ln===1.5&&');
patch('boat human speed 2.5m/s',
  'let A=((Zt.w||Zt.arrowup||0)-(Zt.s||Zt.arrowdown||0))*e*.105;Vn+=A,gt+=A,',
  'let __bi=(Zt.w||Zt.arrowup||0)-(Zt.s||Zt.arrowdown||0);window.__boatV=window.__boatV||0;let __bd=__bi*2.5-window.__boatV,__ba=.35*e;window.__boatV+=Math.max(-__ba,Math.min(__ba,__bd));let A=window.__boatV*e/604;Vn+=A,gt+=A,');
patch('walk hint speeds',
  '<footer hidden>W A S D untuk berjalan · Seret untuk melihat sekitar</footer>',
  '<footer hidden>WASD berjalan · Shift lari · Seret untuk melihat sekitar</footer>');


/* 6c. PAN + ZOOM KE TITIK (arahan Bung 29 Dec): titik fokus bisa digeser,
       tidak terkunci di masjid. Seret = pan, roda/pinch = zoom ke kursor,
       klik kanan/Shift+seret = putar. */
patch('zoom to cursor',
  'function ol(i){Qt?Es=yf(Es*i,32,96):bn=yf(bn*i,60,Math.max(9500,9200/Lt.aspect))}',
  'function ol(i,cx,cy){if(Qt){Es=yf(Es*i,32,96);return}let __old=bn;bn=yf(bn*i,60,Math.max(9500,9200/Lt.aspect));if(cx!=null&&bn!==__old){let __f=bn/__old,__hh=__old*Math.tan(Es*Math.PI/360),__hw=__hh*Lt.aspect,__nx=cx/innerWidth*2-1,__ny=1-cy/innerHeight*2,__rx=W(gt),__rz=-H(gt),__fx=-H(gt),__fz=-W(gt),__sy=Math.max(.35,H(It));$A+=(__rx*__nx*__hw+__fx*__ny*__hh/__sy)*(1-__f);gs+=(__rz*__nx*__hw+__fz*__ny*__hh/__sy)*(1-__f);let __r=Math.hypot($A,gs);__r>2700&&($A*=2700/__r,gs*=2700/__r)}}');
patch('wheel zoom to cursor',
  'yi.onwheel=i=>ol(Math.exp(i.deltaY*.001));',
  'yi.onwheel=i=>{i.preventDefault();ol(Math.exp(i.deltaY*.001),i.clientX,i.clientY)};yi.oncontextmenu=i=>i.preventDefault();');
patch('drag pan aerial',
  'else gt-=(i.clientX-e.clientX)*.006,It=yf(It+(i.clientY-e.clientY)*(Qt?-.005:.005),Qt?-1.25:.16,Qt?1:1.56);',
  'else if(Qt||i.buttons&2||i.shiftKey)gt-=(i.clientX-e.clientX)*.006,It=yf(It+(i.clientY-e.clientY)*(Qt?-.005:.005),Qt?-1.25:.16,Qt?1:1.56);else{let __dx=i.clientX-e.clientX,__dy=i.clientY-e.clientY,__wpp=2*bn*Math.tan(Es*Math.PI/360)/innerHeight,__sy=Math.max(.35,H(It));$A-=W(gt)*__dx*__wpp-H(gt)*__dy*__wpp/__sy;gs-=-H(gt)*__dx*__wpp-W(gt)*__dy*__wpp/__sy;let __r=Math.hypot($A,gs);__r>2700&&($A*=2700/__r,gs*=2700/__r)}');
patch('pinch zoom to midpoint',
  'ol(n(e)/Math.max(1,n(i)))',
  'ol(n(e)/Math.max(1,n(i)),(i.clientX+t.clientX)/2,(i.clientY+t.clientY)/2)');


/* 6d. Kereta monorel balok dijejer DIHAPUS — diganti kereta berbentuk
       dinamis di life.js (hidung meruncing, pita jendela, skirt beam). */
patch('remove box monorail train',
  'for(let e of[-14,0,14])ne(Le,i+e,21.5,1e3,13.6,5,4.5),ne(Rn,i+e,22,1e3,13.7,2,4.7),ne(Ft,i+e,20,1e3,13.7,.7,4.7)',
  '');

/* 7. Enhancement layer: canal walls/railing/promenade, mosque detail,
      utilities & civic assets — injected before the instancing flush so
      ne()/je()/ze() instances are actually rendered. */
patch('enhance layer injection',
  'for(let[i,e]of Yo){let t=new Map',
  enhance + '\n' + life + '\nfor(let[i,e]of Yo){let t=new Map');

/* 8. Modern client overlay (governor UI + API + GLB viewer) */


mkdirSync(join(root, 'public'), { recursive: true });
writeFileSync(join(root, 'public/legacy.html'), html);
writeFileSync(join(root, 'public/index.html'), html); /* gaya kartun = halaman utama (arahan Bung 29 Dec) */
console.log(`public/index.html + legacy.html written (${html.length} bytes)`);
