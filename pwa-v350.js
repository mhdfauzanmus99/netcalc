(()=>{
'use strict';
const VERSION='3.5.0', $=id=>document.getElementById(id);
const button=$('update-app'), notice=$('update-status'), status=$('version-status'), offline=$('offline-status'), check=$('check-update');
let reg, candidate=null, candidateVersion='', applying=false, reloading=false, generation=0, timer, checking=false;
const online=()=>navigator.onLine!==false;
function network(){ $('network-status').textContent=online()?'Online (browser reported)':'Offline';check.disabled=!reg||!online()||checking||applying; }
function message(text){status.textContent=text;notice.textContent=text;notice.hidden=!applying&&!candidate;}
function getStatus(worker){return new Promise(resolve=>{if(!worker)return resolve(null);const channel=new MessageChannel();let timeout=setTimeout(()=>finish(null),1800);function finish(value){clearTimeout(timeout);channel.port1.close();resolve(value);}channel.port1.onmessage=e=>finish(e.data&&typeof e.data.version==='string'?e.data:null);try{worker.postMessage('GET_STATUS',[channel.port2]);}catch{finish(null);}});}
function newer(a,b){const parse=v=>/^\d+\.\d+\.\d+$/.test(v)?v.split('.').map(Number):null;const x=parse(a),y=parse(b);if(!x||!y)return false;for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]>y[i];}return false;}
function reload(){if(reloading)return;reloading=true;clearTimeout(timer);location.reload();}
async function sync(){
 const n=++generation, waiting=reg&&reg.waiting, controller=navigator.serviceWorker.controller;
 const [w,c]=await Promise.all([getStatus(waiting),getStatus(controller)]);
 if(n!==generation||reloading)return;
 offline.textContent=c&&c.ready?'Ready':controller?'Not verified':'Not ready — first visit or no active worker';
 $('pwa-status').textContent=c&&c.ready?'Offline mode ready.':'Offline availability is not yet verified.';
 if(applying){if(c&&c.version===candidateVersion){reload();return;}return;}
 candidate=null;candidateVersion='';button.hidden=true;button.disabled=false;
 if(w&&w.ready&&newer(w.version,VERSION)&&reg.waiting===waiting){candidate=waiting;candidateVersion=w.version;button.textContent='Update to v'+w.version+' — reload';button.hidden=false;message('Update v'+w.version+' ready. Reloading will clear unsaved inputs.');}
 else if(c&&newer(c.version,VERSION)){candidate=controller;candidateVersion=c.version;button.textContent='Reload to v'+c.version;button.hidden=false;message('A newer version is active. Reloading will clear unsaved inputs.');}
 else if(w&&w.ready&&w.version===VERSION&&reg.waiting===waiting){message('Current version already loaded; finishing offline setup.');try{waiting.postMessage('SKIP_WAITING');}catch{message('Offline setup pending. Try checking again.');}}
 else if(waiting&&!w){message('A waiting worker could not report its version. Close all NetCalc windows and reopen online if needed.');}
 else if(reg&&reg.installing){message('Downloading update…');}
 else if(c&&c.version===VERSION){message('Up to date');}
 else if(c){message('Worker version '+c.version+' differs from this page. Check for updates online.');}
 else{message('Update status not yet verified');}
 network();
}
function watch(worker){if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='installed'||worker.state==='activated'||worker.state==='redundant')sync();});}
button.addEventListener('click',()=>{
 if(!candidate||applying)return;
 applying=true;button.disabled=true;network();message('Activating v'+candidateVersion+'…');
 if(candidate===navigator.serviceWorker.controller){reload();return;}
 timer=setTimeout(async()=>{applying=false;button.disabled=false;await sync();status.textContent='Activation not confirmed. Close other NetCalc windows or try again.';notice.textContent=status.textContent;notice.hidden=false;network();},12000);
 try{candidate.postMessage('SKIP_WAITING');}catch{clearTimeout(timer);applying=false;button.disabled=false;message('Activation failed. Please try again.');network();}
});
async function update(){if(!reg||checking||applying||!online())return;checking=true;network();status.textContent='Checking for updates…';try{await reg.update();watch(reg.installing);await sync();}catch{status.textContent='Update check failed. Try again online.';}finally{checking=false;network();}}
check.addEventListener('click',update);window.addEventListener('online',()=>{network();update();});window.addEventListener('offline',network);network();
if(!('serviceWorker' in navigator)||!window.isSecureContext){status.textContent='Updates require HTTPS or localhost';offline.textContent='Unavailable';return;}
navigator.serviceWorker.addEventListener('controllerchange',sync);
navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{reg=r;reg.addEventListener('updatefound',()=>{watch(reg.installing);sync();});watch(reg.installing);network();sync();}).catch(()=>{status.textContent='Service worker setup failed. Retry online.';offline.textContent='Unavailable';});
})();
