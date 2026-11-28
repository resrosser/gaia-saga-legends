/* Gaia Saga Legends standalone: Firebase stands in for the services the game used inside Claude (database and player id). */
(function(){
const CFG={apiKey:"AIzaSyCa-k2E4_bp8EQhDjwBsbukdKbiNnLk2J0",authDomain:"gaia-saga-legends.firebaseapp.com",projectId:"gaia-saga-legends",storageBucket:"gaia-saga-legends.firebasestorage.app",messagingSenderId:"628682243235",appId:"1:628682243235:web:cbad92bdafb22f0f949316",measurementId:"G-ZW4SFLSH7X"};
let ready=null;
function init(){if(ready)return ready;ready=new Promise(res=>{try{
 if(typeof firebase==='undefined'||!navigator.onLine){FB.failed=true;res(null);return;}
 firebase.initializeApp(CFG);const auth=firebase.auth(),fs=firebase.firestore();try{fs.settings({ignoreUndefinedProperties:true,merge:true});}catch(e){}
 auth.getRedirectResult().then(r=>{if(r&&r.user&&sessionStorage.getItem('gsl_fb_redirect')){sessionStorage.removeItem('gsl_fb_redirect');}}).catch(()=>{});
 let done=false;const fin=v=>{if(!done){done=true;if(!v)FB.failed=true;res(v);}};
 auth.onAuthStateChanged(u=>{if(u){FB.user=u;fin({auth,fs});try{if(typeof render==='function')render();}catch(e){}}else auth.signInAnonymously().catch(()=>fin(null));});
 setTimeout(()=>fin(null),15000);
}catch(e){res(null);}});return ready;}
const P=p=>String(p).replace(/^data\/users\//,'users/');
const enc=v=>{if(Array.isArray(v))return v.map(x=>Array.isArray(x)?{__arr:enc(x)}:enc(x));if(v&&typeof v==='object'){const o={};for(const k in v){if(v[k]!==undefined&&typeof v[k]!=='function')o[k]=enc(v[k]);}return o;}return v;};
const dec=v=>{if(Array.isArray(v))return v.map(dec);if(v&&typeof v==='object'){if(Object.keys(v).length===1&&Array.isArray(v.__arr))return dec(v.__arr);const o={};for(const k in v)o[k]=dec(v[k]);return o;}return v;};
const wrapSnap=s=>({exists:s.exists,id:s.id,data:()=>s.exists?dec(s.data()):undefined});
function docW(fs,path){const r=fs.doc(P(path));return {id:r.id,get:async()=>wrapSnap(await r.get()),set:o=>r.set(enc(o)),update:o=>r.update(enc(o)),delete:()=>r.delete(),onSnapshot:(cb,err)=>r.onSnapshot(s=>cb(wrapSnap(s)),e=>{if(err)err(e);})};}
function colW(fs,path,q){const base=q||fs.collection(P(path));const w={doc:id=>docW(fs,path+'/'+id),orderBy:(f,d)=>colW(fs,path,base.orderBy(f,d)),limit:n=>colW(fs,path,base.limit(n)),where:(a,o,b)=>colW(fs,path,base.where(a,o,b)),
 get:async()=>{const s=await base.get();return {docs:s.docs.map(wrapSnap),size:s.size,empty:s.empty};},onSnapshot:(cb,err)=>base.onSnapshot(s=>cb({docs:s.docs.map(wrapSnap),size:s.size,empty:s.empty}),e=>{if(err)err(e);})};return w;}
const FB=window.GSL_FB={user:null,ready:init,
 info(){const u=FB.user;if(!u)return null;return {guest:u.isAnonymous,name:u.displayName||(u.email||'').split('@')[0]||'Player'};},
 async google(){const c=await init();if(!c)throw new Error('offline');const p=new firebase.auth.GoogleAuthProvider();const u=c.auth.currentUser;
  try{if(u&&u.isAnonymous)await u.linkWithPopup(p);else await c.auth.signInWithPopup(p);location.reload();}
  catch(e){if(e&&e.code==='auth/credential-already-in-use'&&e.credential){await c.auth.signInWithCredential(e.credential);location.reload();return;}
   if(e&&['auth/popup-blocked','auth/operation-not-supported-in-this-environment','auth/web-storage-unsupported'].includes(e.code)){sessionStorage.setItem('gsl_fb_redirect','1');if(u&&u.isAnonymous)await u.linkWithRedirect(p);else await c.auth.signInWithRedirect(p);return;}throw e;}},
 async signOut(){const c=await init();if(c){await c.auth.signOut();location.reload();}}};
window.claude={use:async name=>{const c=await init();if(!c)return null;
 if(name==='db')return {doc:p=>docW(c.fs,p),collection:p=>colW(c.fs,p)};
 if(name==='user')return {id:async()=>c.auth.currentUser?c.auth.currentUser.uid:null,canEdit:async()=>true};
 return null;}};
})();
