import { chromium } from 'playwright-core';
const exe = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await chromium.launch({ executablePath: exe, args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 900, height: 560 } });
let errors = 0; page.on('pageerror', e => { if (++errors <= 3) console.log('[pageerror]', e.message); });
await page.goto('http://127.0.0.1:3075/', { waitUntil: 'load', timeout: 30000 });
await page.waitForTimeout(7000);
await page.mouse.move(450, 430);
for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, -800); await page.waitForTimeout(400); }
await page.waitForTimeout(5000);
await page.screenshot({ path: 'shots/jalan-kendaraan.png', timeout: 90000 });
console.log('errors:', errors);
await browser.close(); process.exit(0);
