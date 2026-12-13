const { chromium, firefox, webkit } = require('playwright');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { setTimeout: delay } = require('node:timers/promises');
const path = require('node:path');
const origin = 'http://127.0.0.1:8080/';
async function probe() {
 try { await fetch(origin, {signal: AbortSignal.timeout(1000)}); return true; }
 catch { return false; }
}
async function stop(server) {
 if (server.exitCode !== null || server.signalCode !== null) return;
 const exited = once(server, 'exit');
 server.kill('SIGTERM');
 await exited;
}
(async()=>{
 const name=process.argv[2]||'chromium';
 let browser;
 if (await probe()) throw Error('Port 8080 already in use; stop the existing test server.');
 const server=spawn('python3',[path.join(__dirname,'serve.py')],{stdio:'inherit'});
 server.on('error',e=>console.error('Test server error:',e));
 try {
 for(let i=0;i<60 && !(await probe());i++) await delay(500);
 assert.ok(await probe(),'Test server did not start');
 assert.equal(server.exitCode,null,'Test server exited unexpectedly');
 browser=await ({chromium,firefox,webkit}[name]).launch();
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage(); const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.cspErrors=[];document.addEventListener('securitypolicyviolation',e=>window.cspErrors.push(e.violatedDirective));});
 await page.goto('http://127.0.0.1:8080/');
 await page.locator('#result').getByText('192.168.0.0/24',{exact:true}).waitFor();
 await page.locator('#cidr').fill('2001:db8::1/64');
 await page.locator('#form button').click();
 await page.locator('#result').getByText('2001:db8::/64',{exact:true}).waitFor();
 await page.locator('[data-panel="summary"]').click();
 await page.locator('#summaryform button').click();
 assert.match(await page.locator('#summaryout').textContent(),/192\.168\.0\.0\/23/);
 await page.locator('[data-panel="vlsm"]').click();
 await page.locator('#vlsmform button.primary').click();
 await page.locator('#vresults').waitFor({state:'visible'});
 await page.locator('[data-panel="calculator"]').click();
 await page.locator('#fold-reference summary').click();
 await page.locator('#ref-all').check();
 assert.equal(await page.locator('#ipv4ref tr').count(),33);
 await page.locator('#ref6').click();
 assert.equal(await page.locator('#ipv6ref tr').count(),129);
 assert.deepEqual(errors,[]); assert.deepEqual(await page.evaluate(()=>window.cspErrors),[]);
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:30000});
 await page.waitForFunction(async()=>{
   const cache=await caches.open('netcalc-v3.6.0');
   const files=['index.html','app-v360.css','app-v360.js','pwa-v360.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
   return (await Promise.all(files.map(f=>cache.match(new URL(f,location.href).href)))).every(Boolean);
 },{}, {timeout:30000});
 await stop(server);
 assert.equal(await probe(),false,'Origin must be unreachable before offline navigation');
 console.log('Origin stopped; testing cached navigation with a fresh URL');
 await page.goto(origin+'?offline-smoke=1',{waitUntil:'domcontentloaded'});
 assert.ok(await page.evaluate(()=>!!navigator.serviceWorker.controller),'Offline page must be controlled by service worker');
 await page.locator('#cidr').fill('10.0.0.1/30'); await page.locator('#form button').click();
 await page.locator('#result').getByText('10.0.0.0/30',{exact:true}).waitFor();
 assert.deepEqual(errors,[]); assert.deepEqual(await page.evaluate(()=>window.cspErrors),[]); console.log(`${name}: calculator, reference, summary, VLSM, CSP and offline smoke checks passed`);
 } finally {try {if(browser) await browser.close();} finally {await stop(server);}}
})().catch(e=>{console.error(e);process.exitCode=1;});
