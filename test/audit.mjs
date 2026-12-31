import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[]; p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message)});
await p.goto('http://127.0.0.1:3084/',{waitUntil:'load',timeout:120000});
await p.waitForTimeout(12000);
const info=await p.evaluate(()=>({life:window.__astaLife||null,
  canvases:document.querySelectorAll('canvas').length}));
console.log(JSON.stringify(info),'errors',errs.length);
await p.screenshot({path:'shots/audit-udara.png'});
await p.mouse.wheel(0,-2400); await p.waitForTimeout(2500);
await p.screenshot({path:'shots/audit-dekat.png'});
await b.close();
