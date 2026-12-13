const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../app-v341.js'),'utf8');
// Load only named pure functions, not browser event handlers.
const names=['parse4','parse6','fmt4','expanded','fmt6','parse','type','summarize','planVlsm','mtuBudget','bwCalc','slaCalc','slaMonthSeconds','slaIncidentSeconds'];
const context=vm.createContext({});
for(const name of names){const start=source.indexOf('function '+name+'('); assert.ok(start>=0); const end=source.indexOf('\n',start); let body=source.slice(start,end); if(['type','planVlsm','bwCalc','slaCalc','slaMonthSeconds','slaIncidentSeconds'].includes(name)) body=source.slice(start,source.indexOf('\n}',start)+2); vm.runInContext(body,context);}
const run=expr=>vm.runInContext(expr,context);
test('IPv4 CIDR',()=>assert.equal(run("fmt4(parse('192.0.2.7/24').start)"),'192.0.2.0'));
test('IPv6 CIDR',()=>assert.equal(run("fmt6(parse('2001:db8::1/64').start)"),'2001:db8::'));
test('IPv4 mask validation',()=>assert.throws(()=>run("parse('192.0.2.7/255.0.255.0')")));
test('exact route aggregation',()=>assert.equal(run("summarize('192.0.2.0/25 192.0.2.128/25')"),'192.0.2.0/24'));
test('IPv6 aggregation',()=>assert.equal(run("summarize('2001:db8::/64 2001:db8:0:1::/64')"),'2001:db8::/63'));
test('mixed VLSM',()=>assert.equal(run("planVlsm('192.0.2.0/24',[{name:'A',mode:'cidr',value:'25'},{name:'B',mode:'hosts',value:'20'}]).used"),160n));
test('MTU',()=>assert.equal(run('mtuBudget(1500,[8,60],0).mtu'),1432));
test('bandwidth transfer',()=>assert.equal(run("bwCalc('transfer',1e11,1e8,0,0,100,0).seconds"),8000));
test('SLA 99.9 monthly budget',()=>assert.ok(Math.abs(run('slaCalc(2592000,0,99.9).allowed')-2592)<1e-6));
test('SLA breach',()=>assert.equal(run('slaCalc(2592000,26100,99).met'),false));
test('SLA exact boundary',()=>assert.equal(run('slaCalc(2592000,25920,99).met'),true));
test('SLA 100% zero downtime',()=>assert.equal(run('slaCalc(86400,0,100).met'),true));
test('SLA rejects excessive downtime',()=>assert.throws(()=>run('slaCalc(60,61,99)')));
test('Leap month',()=>assert.equal(run("slaMonthSeconds('2028-02')"),2505600));
test('Incident crosses midnight',()=>assert.equal(run("slaIncidentSeconds('2026-12-13T23:00','2026-12-14T01:00')"),7200));
test('Incident rejects reversed times',()=>assert.throws(()=>run("slaIncidentSeconds('2026-12-14T01:00','2026-12-13T23:00')")));
