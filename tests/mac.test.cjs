const {test}=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const s=fs.readFileSync(require('node:path').join(__dirname,'../app-v351.js'),'utf8');const ctx=vm.createContext({crypto:crypto.webcrypto});
for(const name of ['parse4','parse6','fmt4','expanded','fmt6','parse','parseMac','macCalc','randomMac']){const start=s.indexOf('function '+name+'(');const end=['parseMac','macCalc'].includes(name)?s.indexOf('\n}',start)+2:s.indexOf('\n',start);vm.runInContext(s.slice(start,end),ctx)}
const run=x=>vm.runInContext(x,ctx), val=(mac,prefix,key)=>run(`Object.fromEntries(macCalc(${JSON.stringify(mac)},${JSON.stringify(prefix)}))[${JSON.stringify(key)}]`);
test('standard EUI-64 example',()=>assert.equal(val('00:11:22:33:44:55','2001:db8::/64','IPv6 address from prefix'),'2001:db8::211:22ff:fe33:4455'));
test('link local',()=>assert.equal(val('00:11:22:33:44:55','','Link-local IPv6'),'fe80::211:22ff:fe33:4455'));
test('local bit flipped',()=>assert.equal(val('02:11:22:33:44:55','','Modified EUI-64 IID'),'0011:22ff:fe33:4455'));
test('all formats',()=>{for(const m of ['0011.2233.4455','00-11-22-33-44-55','001122334455','00:11:22:33:44:55'])assert.equal(val(m,'','Plain hexadecimal'),'001122334455')});
test('invalid MAC',()=>assert.throws(()=>val('00:11-22:33:44:55','','Plain hexadecimal')));
test('broadcast',()=>assert.equal(val('ff:ff:ff:ff:ff:ff','','Address type'),'Broadcast'));
test('multicast cannot derive IID',()=>assert.equal(val('01:00:5e:00:00:01','','Link-local IPv6'),undefined));
test('all zero cannot derive IID',()=>assert.equal(val('00:00:00:00:00:00','','Link-local IPv6'),undefined));
test('invalid prefix length and host bits',()=>{for(const p of ['2001:db8::/56','2001:db8::1/64','192.0.2.0/24','ff00::/64'])assert.throws(()=>val('00:11:22:33:44:55',p,'Link-local IPv6'))});
test('random MAC locally administered unicast',()=>{for(let i=0;i<50;i++)assert.equal(run('parseMac(randomMac())[0]&3'),2)});
