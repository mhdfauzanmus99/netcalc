const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../pwa-v341.js'),'utf8');
const settle=()=>new Promise(r=>setImmediate(r));
async function setup({waitingVersion,activeVersion='3.4.1',ready=true}={}){
 class Target{constructor(){this.events={};this.hidden=true;this.disabled=false;this.textContent='';}addEventListener(n,f){(this.events[n]??=[]).push(f);}emit(n){for(const f of this.events[n]||[])f();}}
 let reloads=0,checks=0,activations=0;const elements={};const document={getElementById:id=>elements[id]??=new Target()};const serviceWorker=new Target();const reg=new Target();
 function worker(version){const w=new Target();w.postMessage=(msg,ports)=>{if(msg==='GET_STATUS')queueMicrotask(()=>ports[0].send({version,ready}));if(msg==='SKIP_WAITING'){activations++;reg.waiting=null;serviceWorker.controller=w;serviceWorker.emit('controllerchange');}};return w;}
 class Channel{constructor(){this.port1={close(){},onmessage:null};this.port2={send:data=>this.port1.onmessage?.({data})};}}
 serviceWorker.controller=activeVersion?worker(activeVersion):null;reg.waiting=waitingVersion?worker(waitingVersion):null;reg.update=async()=>{checks++;};serviceWorker.register=async()=>reg;
 const navigator={onLine:true,serviceWorker};const window=new Target();window.isSecureContext=true;
 vm.runInNewContext(source,{document,navigator,window,location:{reload:()=>reloads++},MessageChannel:Channel,setTimeout,clearTimeout});await settle();await settle();
 return {elements,reg,serviceWorker,navigator,window,worker,get reloads(){return reloads},get checks(){return checks},get activations(){return activations}};
}
test('current version is ready without update prompt',async()=>{const s=await setup();assert.equal(s.elements['version-status'].textContent,'Up to date');assert.equal(s.elements['offline-status'].textContent,'Ready');assert.equal(s.elements['update-app'].hidden,true);});
test('manual check same version does not show prompt',async()=>{const s=await setup();s.elements['check-update'].emit('click');await settle();assert.equal(s.checks,1);assert.equal(s.elements['update-app'].hidden,true);});
test('newer waiting worker activates and reloads only once',async()=>{const s=await setup({waitingVersion:'3.4.2'});assert.equal(s.elements['update-app'].hidden,false);assert.match(s.elements['update-app'].textContent,/3\.4\.2/);s.elements['update-app'].emit('click');await settle();s.serviceWorker.emit('controllerchange');await settle();assert.equal(s.activations,1);assert.equal(s.reloads,1);});
test('same-version worker activates without notification or reload',async()=>{const s=await setup({waitingVersion:'3.4.1',activeVersion:'3.4.0'});assert.equal(s.elements['update-app'].hidden,true);assert.equal(s.activations,1);assert.equal(s.reloads,0);});
test('newer active worker offers reload after another tab updates',async()=>{const s=await setup({activeVersion:'3.4.2'});assert.equal(s.elements['update-app'].hidden,false);s.elements['update-app'].emit('click');assert.equal(s.reloads,1);});
test('offline cache not ready is not reported ready',async()=>{const s=await setup({ready:false});assert.equal(s.elements['offline-status'].textContent,'Not verified');});
test('offline disables manual update check',async()=>{const s=await setup();s.navigator.onLine=false;s.window.emit('offline');assert.equal(s.elements['check-update'].disabled,true);assert.equal(s.elements['network-status'].textContent,'Offline');});
