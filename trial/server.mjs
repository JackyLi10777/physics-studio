import http from 'node:http';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFileSync,existsSync,statSync } from 'node:fs';
import { fake, Timestamp } from '../.studio/tests/fakes/core.mjs';
import * as fs from '../.studio/tests/fakes/firestore.mjs';
import { httpsCallable } from '../.studio/tests/fakes/functions.mjs';
import { seed } from './seed.mjs';
import {labelTrial} from "./trial-notice.mjs";
const require=createRequire(import.meta.url), Module=require('module'), mocks=require('../.studio/tests/fakes/admin.cjs'), original=Module._load;
Module._load=function(id,...other){return mocks[id]||original.call(this,id,...other)};
try { fake.handlers=require('../.studio/functions/index.js'); }
finally { Module._load=original; }
fake.afterWrite=async(path,prev,next)=>{
 const m=path.match(/^classes\/([^/]+)$/);if(!m)return;
 const snap=d=>({exists:d!==undefined,data:()=>d});
 await fake.handlers.syncMembers.run({params:{classId:m[1]},data:{before:snap(prev),after:snap(next)}});
};
const root=new URL('../.studio/',import.meta.url);
const local=s=>new URL(s,import.meta.url);
const client=s=>new URL(s,root);
const read=u=>readFileSync(u,'utf8');
const roles=await seed(fake,Timestamp,httpsCallable);
async function rpc({role,op,args}){
 if(!Object.hasOwn(roles,role))throw Error('Choose a demo role');
 fake.user=roles[role];
 if(op==='call'&&Object.hasOwn(fake.handlers,args[0])&&!fake.handlers[args[0]].__trigger)return httpsCallable(null,args[0])(args[1]);
 if(op==='getDoc'){const s=await fs.getDoc(args[0]);return {id:s.id,value:s.data()}}
 if(op==='count')return (await fs.getCountFromServer(args[0])).data().count;
 if(op==='getDocs'){const s=await fs.getDocs(args[0]);return s.docs.map(d=>({id:d.id,ref:d.ref,value:d.data()}))}
 if(['setDoc','addDoc','deleteDoc','updateDoc'].includes(op))return fs[op](...args);
 throw Error('Unsupported in preview');
}
let queue=Promise.resolve();
const mime={js:'text/javascript',mjs:'text/javascript',html:'text/html',css:'text/css',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',woff:'font/woff',ttf:'font/ttf',json:'application/json'};

// Serve the assembled app through a same-origin bridge. No Firebase SDK or project config.
const site = Object.fromEntries(['index.html','js/teacher.js','js/docx.js','js/feedback.js'].map(name=>[name,read(client(name))]));
labelTrial(site);
site['js/feedback.js']=site['js/feedback.js'].replace(
  /function contactLinks\(user, f, q, classes\) \{[\s\S]*?\n\}/,
  'function contactLinks(user, f, q, classes) { return [el("details", {}, [el("summary", {}, "Preview reply"), el("p", {}, contactText(f, q, classes))])]; }'
);
if(site['js/feedback.js'].includes('mail.google.com')) throw Error('Check the trial contact controls.');
const shell=site['index.html']
  .replace(/https:\/\/cdn.jsdelivr.net\/npm\/@tabler\/icons-webfont@[^/]+\/dist\//g,'/icons/')
  .replace(/https:\/\/cdnjs.cloudflare.com\/ajax\/libs\/mathjax\/[^/]+\/es5\/tex-mml-chtml.min.js/,'/math/tex-mml-chtml.js');
const csp="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";
const host=()=> '127.0.0.1:'+server.address().port;
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Physics-Preview','local-trial');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Security-Policy',csp);
 if(req.headers.host!==host()){res.writeHead(403);res.end();return}
 try {
 const url=new URL(req.url,'http://'+host());
 const path=url.pathname;
 if(path==='/rpc'&&req.method==='POST'&&req.headers.origin==='http://'+host()&&req.headers['x-physics']==='trial'){
  res.setHeader('Content-Type','application/json');
  try{
   let data='';req.setEncoding('utf8');
   for await (const chunk of req){data+=chunk;if(data.length>1000000)throw Error('Trial only');}
   const payload=JSON.parse(data,(k,v)=>v&&typeof v._ms==='number'?new Timestamp(v._ms):v);
   const task=queue.then(()=>rpc(payload));queue=task.catch(()=>{});
   res.end(JSON.stringify({result:await task}));
  }catch(e){res.end(JSON.stringify({error:e.message,code:e.code}));}
  return;
 }
 if(req.method!=='GET'||!/^[a-zA-Z0-9_/.-]+$/.test(path)||path.includes('..')||path.includes('//')){res.writeHead(400);res.end();return}
 if(path==='/'||path==='/index.html'){
  const role=url.searchParams.get('as');
  const trial=role==='student'||role==='teacher';
  const roleLink=(key,label,route,name)=>{
   const title=label+'<span class="account-name"> · '+name+'</span>';
   return key===role ? '<span class="current-role" aria-current="true">'+title+'</span>'
     : '<a href="/?as='+key+route+'">'+title+'</a>';
  };
  const strip='<div class="try" role="navigation" aria-label="Local demo"><a href="/">Home</a><span>AI sample questions</span>'+roleLink('student','Student','#/','Alex')+roleLink('teacher','Teacher','#/t','Ms Lam')+'</div>';
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
  res.end(trial?shell.replace('<body>','<body>'+strip):read(local('welcome.html')));return;
 }
 if(/^\/figures\/lab(?:[12456]|103)\.png$/.test(path)&&fake.files.has(path.slice(1))){
  res.writeHead(200,{'Content-Type':'image/png'});res.end(fake.files.get(path.slice(1)));return
 }
 let file;
 if(/^\/(js|css)\//.test(path)||/^\/(favicon(-32)?|apple-touch-icon|trajectory)\.(png|svg)$/.test(path))file=client(path.slice(1));
 if(/^\/(core|firestore|auth|app|storage|rules)\.mjs$/.test(path))file=client('tests/fakes'+path);
 if(path==='/bridge.mjs')file=local('bridge.mjs');
 if(path.startsWith('/icons/'))file=local('../node_modules/@tabler/icons-webfont/dist/'+path.slice(7));
 if(path.startsWith('/math/'))file=local('../node_modules/mathjax/es5/'+path.slice(6));
 const type=mime[path.split('.').pop()];
 if(!file||!existsSync(file)||!type||!statSync(file).isFile()){res.writeHead(404);res.end('Not available');return}
 let content=site[path.slice(1)]??readFileSync(file);
 if(/^\/js\/[^/]+\.js$/.test(path)){
  content=content.toString().replace(/https:\/\/www.gstatic.com\/firebasejs\/[^/]+\/firebase-[\w-]+\.js/g,'/bridge.mjs');
 }
 // The two roles share the same static build. Never reuse a page, RPC or question figure.
 if (/^\/(icons|math|js\/vendor)\//.test(path) ||
     (/^\/(js|css)\//.test(path) && url.searchParams.has('v'))) {
  res.setHeader('Cache-Control','private, max-age=300');
 }
 res.writeHead(200,{'Content-Type':type});res.end(content);
 } catch (err) {
  console.error(err.message);
  res.writeHead(500);res.end('Could not open this local resource.');
 }
});
server.listen(0,'127.0.0.1',()=>{
 console.log('Physics Studio · local trial');
 const url = 'http://' + host() + '/';
 console.log(url);
 console.log('Keep this process running. Press Ctrl+C to stop and clear the sample class.');
 if (process.platform === 'win32' && process.argv.includes('--open')) {
  spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], {windowsHide:true, stdio:'ignore'})
   .on('error', () => console.log('Open the address above in your browser.'));
 }
});
