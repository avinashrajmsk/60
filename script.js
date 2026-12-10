(function(){
'use strict';
const $=s=>document.querySelector(s);
const PERMS=[
  ['students','Students','school'],['attendance','Attendance','fact_check'],['fees','Fees','payments'],
  ['exams','Exams / Results','quiz'],['teachers','Teachers','group'],['notices','Notices','campaign'],
  ['gallery','Gallery','photo_library'],['reports','Reports','bar_chart']
];
const KEY='sure60_staff', SESS='sure60_session';
// Owner login: username "Avinash", password "Avinash" (demo, client-side only)
const OWNER={user:'avinash'};
let role='owner';

async function sha(t){
  const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
const getStaff=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return[]}};
const setStaff=v=>localStorage.setItem(KEY,JSON.stringify(v));
function snack(m){const s=$('#snack');s.textContent=m;s.classList.add('show');clearTimeout(snack.t);snack.t=setTimeout(()=>s.classList.remove('show'),2600)}
function esc(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

// ripple
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('.ripple');if(!b)return;
  const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');
  s.className='rp';s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
  b.appendChild(s);setTimeout(()=>s.remove(),600);
});
// sparks
(function(){const w=$('.sparks');for(let i=0;i<22;i++){const p=document.createElement('i');
  p.style.left=Math.random()*100+'%';p.style.animationDuration=(6+Math.random()*8)+'s';p.style.animationDelay=(-Math.random()*10)+'s';
  p.style.width=p.style.height=(3+Math.random()*5)+'px';w.appendChild(p)}})();
$('#yr').textContent=new Date().getFullYear();

// role switch
document.querySelectorAll('.seg').forEach(b=>b.addEventListener('click',()=>{
  role=b.dataset.role;
  document.querySelectorAll('.seg').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-selected',x===b)});
  $('.segmented').classList.toggle('staff',role==='staff');
  const t=$('#formTitle');t.textContent=role==='owner'?'Owner Login':'Staff Login';
  t.style.animation='none';void t.offsetWidth;t.style.animation='';
  $('#error').textContent='';
}));
$('#togglePw').addEventListener('click',()=>{
  const p=$('#password'),show=p.type==='password';p.type=show?'text':'password';
  $('#togglePw span').textContent=show?'visibility_off':'visibility';
});

// login
$('#loginForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const u=$('#username').value.trim(),p=$('#password').value,err=$('#error'),btn=e.target.querySelector('button[type=submit]');
  if(!u||!p){err.textContent='Username aur password dono bharein.';return fail()}
  btn.classList.add('loading');
  await new Promise(r=>setTimeout(r,600));
  let session=null;
  if(role==='owner'){
    if(u.toLowerCase()===OWNER.user&&p==='Avinash') session={role:'owner',name:'Avinash'};
  }else{
    const h=await sha(p),s=getStaff().find(x=>x.user.toLowerCase()===u.toLowerCase()&&x.hash===h);
    if(s) session={role:'staff',name:s.user};
  }
  btn.classList.remove('loading');
  if(!session){err.textContent=role==='owner'?'Galat Owner username ya password.':'Galat Staff username ya password, ya owner ne allow nahi kiya.';return fail()}
  sessionStorage.setItem(SESS,JSON.stringify(session));
  err.textContent='';e.target.reset();show(session);
  function fail(){const c=$('.login-card');c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}
});

function permTiles(list,sel,ro,wrap){
  wrap.innerHTML=list.map(([k,l,i])=>`<label class="perm ${ro?'ro '+(sel.includes(k)?'on':'off'):''}"><input type="checkbox" value="${k}" ${sel.includes(k)?'checked':''} ${ro?'disabled':''}><span class="tile"><span class="tick"><span class="material-symbols-rounded">check</span></span><span class="material-symbols-rounded">${i}</span>${l}</span></label>`).join('');
}
function show(s){
  $('#loginView').classList.add('hidden');$('#dashView').classList.remove('hidden');
  $('#welcome').textContent='Namaste, '+s.name+' 🙏';
  $('#roleChip').textContent=s.role==='owner'?'Owner':'Staff';
  $('#ownerArea').classList.toggle('hidden',s.role!=='owner');
  $('#staffArea').classList.toggle('hidden',s.role!=='staff');
  if(s.role==='owner')renderStaff();
  else{const me=getStaff().find(x=>x.user.toLowerCase()===s.name.toLowerCase());permTiles(PERMS,me?me.perms:[],true,$('#myPerms'))}
  const c=$('.dash-card');c.style.animation='none';void c.offsetWidth;c.style.animation='';
}
function renderStaff(){
  const l=getStaff(),ul=$('#staffList');
  if(!l.length){ul.innerHTML='<p class="empty">Abhi koi staff nahi. "Allow" button se banayein.</p>';return}
  ul.innerHTML=l.map((s,i)=>`<li style="animation-delay:${i*60}ms"><span class="av">${esc(s.user[0].toUpperCase())}</span><div class="meta"><b>${esc(s.user)}</b><small>${s.perms.length} permission allowed</small></div><button class="icon-btn" data-del="${i}" aria-label="Delete"><span class="material-symbols-rounded">delete</span></button></li>`).join('');
}
$('#staffList').addEventListener('click',e=>{
  const b=e.target.closest('[data-del]');if(!b)return;
  const l=getStaff();l.splice(+b.dataset.del,1);setStaff(l);renderStaff();snack('Staff hata diya gaya');
});
$('#logoutBtn').addEventListener('click',()=>{
  sessionStorage.removeItem(SESS);$('#dashView').classList.add('hidden');$('#loginView').classList.remove('hidden');
});

// allow dialog
const dlg=$('#allowDialog'),scrim=$('#scrim');
function openDlg(){permTiles(PERMS,[],false,$('#permGrid'));$('#staffForm').reset();$('#dlgErr').textContent='';scrim.classList.remove('hidden');dlg.showModal()}
function closeDlg(){dlg.close();scrim.classList.add('hidden')}
$('#allowBtn').addEventListener('click',openDlg);
$('#closeDlg').addEventListener('click',closeDlg);
dlg.addEventListener('cancel',()=>scrim.classList.add('hidden'));
$('#selAll').addEventListener('click',()=>{
  const bx=[...document.querySelectorAll('#permGrid input')],all=bx.every(x=>x.checked);
  bx.forEach(x=>x.checked=!all);$('#selAll').textContent=all?'Select all':'Clear all';
});
$('#staffForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const u=$('#sUser').value.trim(),p=$('#sPass').value,err=$('#dlgErr');
  const perms=[...document.querySelectorAll('#permGrid input:checked')].map(x=>x.value);
  if(u.length<3)return err.textContent='Username kam se kam 3 akshar ka ho.';
  if(p.length<4)return err.textContent='Password kam se kam 4 akshar ka ho.';
  if(u.toLowerCase()===OWNER.user)return err.textContent='Ye username owner ka hai.';
  if(!perms.length)return err.textContent='Kam se kam ek cheez tick karke allow karein.';
  const l=getStaff();
  if(l.some(x=>x.user.toLowerCase()===u.toLowerCase()))return err.textContent='Ye staff username pehle se hai.';
  l.push({user:u,hash:await sha(p),perms});setStaff(l);
  closeDlg();renderStaff();snack('Staff "'+u+'" allowed ✔');
});

// restore session
try{const s=JSON.parse(sessionStorage.getItem(SESS));if(s)show(s)}catch{}
})();
