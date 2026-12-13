const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const s=fs.readFileSync(path.join(__dirname,'../app-v360.js'),'utf8');const ctx=vm.createContext({});vm.runInContext(s.match(/function referencePrefixes[^\n]+/)[0],ctx);const run=e=>vm.runInContext(e,ctx);
test('IPv4 common list includes point-to-point and host routes',()=>assert.equal(run('referencePrefixes(4,false).slice(-2).join(",")'),'31,32'));
test('IPv6 common list includes delegated and LAN prefixes',()=>assert.equal(run('referencePrefixes(6,false).filter(x=>[48,56,60,64].includes(x)).length'),4));
test('IPv4 full list includes all 33 prefixes',()=>assert.equal(run('referencePrefixes(4,true).join(",")'),Array.from({length:33},(_,i)=>i).join(',')));
test('IPv6 full list includes all 129 prefixes',()=>assert.equal(run('referencePrefixes(6,true).join(",")'),Array.from({length:129},(_,i)=>i).join(',')));
