import { chromium } from 'playwright-core';
const exe = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await chromium.launch({ executablePath: exe, args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
let errors=0; page.on('pageerror',()=>errors++);
const t0=Date.now();
await page.goto('http://127.0.0.1:3082/', { waitUntil:'load', timeout:60000 });
console.log('load ms', Date.now()-t0);
await page.waitForTimeout(8000);
const fps = await page.evaluate(() => new Promise(res => {
  let n=0; const start=performance.now();
  function f(){ n++; if(performance.now()-start<5000) requestAnimationFrame(f); else res(n/5); }
  requestAnimationFrame(f);
}));
console.log('fps swiftshader phone-viewport', fps.toFixed(1), 'errors', errors);
await page.screenshot({ path:'shots/p5-hp.png', timeout:90000 });
await browser.close(); process.exit(0);
