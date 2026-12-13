const { chromium, firefox, webkit } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const name=process.argv[2]||'chromium';
 const browser=await ({chromium,firefox,webkit}[name]).launch();
 try {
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
 await page.waitForFunction(async () => {
    if (!navigator.serviceWorker.controller) return false;
    const cache = await caches.open('netcalc-v3.6.0');
    return !!(await cache.match(
        new URL('index.html', location.href).href
    ));
}, {}, { timeout: 30000 });

await context.setOffline(true);
await page.goto('http://127.0.0.1:8080/', {
    waitUntil: 'domcontentloaded'
});
 await page.locator('#cidr').fill('10.0.0.1/30'); await page.locator('#form button').click();
 await page.locator('#result').getByText('10.0.0.0/30',{exact:true}).waitFor();
 assert.deepEqual(errors,[]); console.log(`${name}: calculator, reference, summary, VLSM, CSP and offline smoke checks passed`);
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
