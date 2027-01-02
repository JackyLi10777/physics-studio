// Loopback-only browser client. Only the test server sees the fixture store.
import {Timestamp} from '/core.mjs';
export {initializeApp} from '/app.mjs';
export {Timestamp,SERVER_TS as ts} from '/core.mjs';
export {getFirestore, connectFirestoreEmulator, collection,doc,documentId,where,orderBy,limit,query,serverTimestamp} from '/firestore.mjs';
export {getStorage, connectStorageEmulator,ref} from '/storage.mjs';
export {GoogleAuthProvider,connectAuthEmulator} from '/auth.mjs';
const role = new URLSearchParams(location.search).get('as');
const reference = location.pathname === '/reference/';
const u = role==='student'?{uid:'p0',email:'trial0@students.example',displayName:'Alex Lee'}:role==='teacher'?{uid:'t1',email:'demo-teacher@staff.example',displayName:'Ms Lam'}:null;
export const getAuth=()=>({currentUser:u}),onAuthStateChanged=(a,f)=>setTimeout(()=>f(u),0);
export const signOut=()=>{location.href='/'},signInWithPopup=()=>{location.href='/?as=student#/'};
export const getFunctions=()=>({}), connectFunctionsEmulator=()=>{};
// In the sample class, follow one hand-in across both roles. A private practice
// result has no teacher-side assignment. Reuse the list read for the Work badge.
const demoAssignments = new Set();
const other = document.querySelector('.try a[href*="as="]:not([aria-current])');
const original = other?.getAttribute('href');
const name = other?.querySelector('.account-name');
const caption = name?.textContent;
// A report may still be loading or be detached during a presentation.
// Apply changes once the matching private screen has mounted.
const pendingReports = new Set();
// A teacher may change access while the student is still loading the result.
let changedWhileOpening;
function refreshReceipt(receipt, data) {
 if (data.reset) receipt.dispatchEvent(new CustomEvent('submission-reset', {detail:data.reset}));
 const invitation = data.released && receipt.querySelector('.release-status');
 receipt.dispatchEvent(new CustomEvent(invitation ? 'answers-released' : 'refresh-work', {detail:data.assignment}));
}
function refreshReport(id) {
 const notice = document.querySelector('.teacher-results .submission-update');
 if (!notice) {
  pendingReports.add(id);
  return;
 }
 if (document.querySelector('.teacher-results .editbox:not([hidden]), dialog[open]')) {
  notice.firstChild.textContent = 'This assignment has changed. ';
  notice.hidden = false;
 } else notice.querySelector('button').click();
}
function matchAssignment() {
 if (!name) return;
 let destination;
 const receipt = role === 'student' && document.querySelector('.assignment-receipt');
 if (receipt) {
  const id = location.hash.match(/^#\/review\/([\w-]+)_p0$/)?.[1];
  const change = changedWhileOpening;
  changedWhileOpening = null;
  if (change && change.assignment === id) refreshReceipt(receipt, change);
  if (demoAssignments.has(id)) destination = '/?as=teacher#/t/results/demo/'+id;
 } else if (role === 'student' && document.querySelector('.assignment-quiz')) {
  const id = location.hash.match(/^#\/do\/demo\/([\w-]+)$/)?.[1];
  if (id) destination = '/?as=teacher#/t/results/demo/'+id;
 } else if (role === 'teacher' && document.querySelector('.teacher-results')) {
  const id = location.hash.match(/^#\/t\/results\/demo\/([\w-]+)$/)?.[1];
  if (id) destination = '/?as=student#/do/demo/'+id;
  if (pendingReports.delete(id)) refreshReport(id);
 }
 if (!document.querySelector('.projector') && !location.hash.startsWith('#/t/results/')) pendingReports.clear();
 other.href = destination || original;
 name.textContent = destination ? (role === 'teacher' ? ' · View assignment' : ' · View results') : caption;
 other.classList.toggle('same-work', !!destination);
 if (destination) {
  other.title = 'Open this assignment as '+(role === 'teacher' ? 'Alex' : 'Ms Lam');
  other.setAttribute('aria-label', role === 'teacher' ? "Student · View Alex’s assignment" : "Teacher · View this assignment’s results");
 } else {
  other.removeAttribute('title');
  other.removeAttribute('aria-label');
 }
}
const app = document.getElementById('app');
if (app && other) new MutationObserver(matchAssignment).observe(app, {childList:true});

// Let two visible trial windows share updates without polling or interrupting a quiz.
const work = !reference && typeof BroadcastChannel === 'function' ? new BroadcastChannel('physics-studio-work') : null;
if (work) work.onmessage = ({data}) => {
 if (role === 'student') {
  if (data?.reset && !data.reset.attemptId.endsWith('_p0')) return;
  const id = data?.assignment;
  const event = () => new CustomEvent('refresh-work', {detail:id});
  // Home and Work refresh their own lists and badge together. Elsewhere,
  // only the navigation needs to pick up a changed number of assignments.
  const list = document.querySelector('.work-page, .student-home');
  if (!list || !document.hidden || list.matches('.student-home')) (list || document).dispatchEvent(event());
  if (id) {
   document.querySelector('.recall-dialog')?.dispatchEvent(event());
   const flags = document.querySelector('.flagged-sets');
   const receipt = document.querySelector('.assignment-receipt');
   flags?.dispatchEvent(data.reset ? new CustomEvent('submission-reset', {detail:data.reset}) : event());
   if (receipt) refreshReceipt(receipt, data);
   else if (location.hash === '#/review/'+id+'_p0' || location.hash === '#/do/demo/'+id) changedWhileOpening = data;
  }
 }
 if (role === 'teacher' && data?.changedClass) {
  document.querySelector('.teacher-home')?.dispatchEvent(new CustomEvent('refresh-work', {detail:data.changedClass}));
  if (!document.querySelector('.projector') && location.hash === '#/t/results/' + data.changedClass + '/' + data.assignment) refreshReport(data.assignment);
 }
 if (role === 'teacher' && data?.assignment && document.querySelector('.projector')) {
  pendingReports.add(data.assignment);
  if (!data.submitted) document.querySelector('.projector .lesson-view')?.dispatchEvent(new CustomEvent('refresh-work', {detail:data.assignment}));
 }
 if (role === 'teacher' && (data?.submitted || data?.reset)) {
  const matches = hash => data.submitted ? hash === data.submitted : hash.endsWith('/' + data.assignment);
  const link = [...document.querySelectorAll('a.assignment-title')].find(a => matches(a.hash));
  link?.closest('tr')?.querySelector('.submission-count')?.dispatchEvent(new Event('refresh-count'));
  if (matches(location.hash)) {
   const guided = document.getElementById('lesson-guide');
   if (guided && (data.submitted || data.reset?.attemptId===data.assignment+'_p0')) refreshReport(data.assignment);
   else document.querySelector('.teacher-results .submission-update')?.dispatchEvent(new Event('refresh-count'));
  }
 }
};
async function ask(op,...args){
 // The original student home usually saves its daily reading choice on open.
 if (reference && !['getDoc','getDocs','count'].includes(op)) return;
 const assigning = role === 'teacher' && location.hash === '#/t/assign/demo' &&
  /^classes\/demo\/assignments\/id\w+$/.test(args[0]?.path) && document.getElementById('lesson-guide');
 const creating = assigning && op === 'setDoc' && document.querySelector('#lesson-peers');
 const lesson = creating?.checked || undefined;
 const response=await fetch('/rpc',{method:'POST',headers:{'Content-Type':'application/json','X-Physics':'trial'},body:JSON.stringify({role,op,args,lesson})});
 const data=JSON.parse(await response.text(),(k,v)=>v&&typeof v._ms==='number'?new Timestamp(v._ms):v);
 if(data.error)throw Object.assign(Error(data.error),{code:data.code});
 // A read of the pending assignment can confirm a write whose response was lost.
 if (creating || (assigning && op === 'getDoc' && data.result?.value)) {
  window.dispatchEvent(new CustomEvent('lesson-assigned', {detail:{id:args[0].id, receipt:!creating, failed:data.result?.simulated === false}}));
 }
 const changed = ['setDoc','updateDoc','deleteDoc'].includes(op) &&
  /^classes\/[^/]+\/assignments\/[^/]+$/.test(args[0]?.path);
 if (changed) {
  const [,changedClass,,assignment] = args[0].path.split('/');
  work?.postMessage({changedClass,assignment,released:op==='updateDoc' && args[1]?.released===true});
 }
 if (op === 'call' && args[0] === 'submitAnswers' && args[1]?.assignmentId) {
  const {classId,assignmentId} = args[1];
  work?.postMessage({submitted:'#/t/results/'+classId+'/'+assignmentId, assignment:assignmentId});
 }
 if (op === 'call' && args[0] === 'resetSubmission' && data.result?.data?.status === 'reset') {
  const {attemptId,submittedAt} = args[1];
  const assignment = attemptId.replace(/_p\d+$/, '');
  if (assignment !== attemptId) work?.postMessage({assignment, reset:{attemptId,submittedAt}});
 }
 return data.result;
}
const snapshot=o=>({...o,exists:()=>!!o.value,data:()=>o.value});
export const getCountFromServer=async q=>{const count=await ask('count',q);return {data:()=>({count})}};
export const getDoc=async ref=>snapshot(await ask('getDoc',ref));
export async function getDocs(q){
 const docs=(await ask('getDocs',q)).map(snapshot);
 if (role==='teacher' && q.path==='attempts') {
  const id = q.filters?.find(([field,op])=>field==='assignmentId' && op==='==')?.[2];
  if (id && location.hash==='#/t/results/demo/'+id) {
   window.dispatchEvent(new CustomEvent('lesson-report', {detail:{id, handedIn:docs.some(d=>d.id===id+'_p0')}}));
  }
 }
 if (role==='student' && q.path==='classes/demo/assignments') {
  demoAssignments.clear();
  for (const d of docs) demoAssignments.add(d.id);
  matchAssignment();
 }
 return {docs,size:docs.length,empty:docs.length===0,forEach:f=>docs.forEach(f)};
}
// The original Practise and My results pages each request an aggregate that
// Studio has already requested. Reuse it on the same page without using
// another allowance or creating a practice session in the comparison.
export const httpsCallable=(_,name)=>data=>{
 const summary = name === 'myProgress' || (name === 'startMistakes' && data?.preview && !data.fromAttempt);
 if (reference && summary) {
  return window.frameElement?.summary?.[name] ?? Promise.reject(new Error('Reopen this page to compare progress.'));
 }
 const result = ask('call',name,data??{});
 if (summary && app && (data?.includePractice || data?.results)) app.compareSummary = { [name]: result };
 return result;
};
export const setDoc=(...a)=>ask('setDoc',...a),updateDoc=(...a)=>ask('updateDoc',...a),deleteDoc=(...a)=>ask('deleteDoc',...a),addDoc=(...a)=>ask('addDoc',...a);
export function writeBatch(){let actions=[];return {set:(...a)=>actions.push(()=>setDoc(...a)),update:(...a)=>actions.push(()=>updateDoc(...a)),delete:(...a)=>actions.push(()=>deleteDoc(...a)),commit:async()=>{for(const f of actions)await f()}}}
export async function getDownloadURL(r){
 if(/^figures\/lab(?:[12456]|103)\.png$/.test(r.path))return '/'+r.path;
 throw new Error('No school images in this preview.')
}
export function uploadBytes(){throw new Error('Use the sample data for this preview.')}
