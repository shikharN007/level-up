/* Level Up — multiplayer habit RPG for training, food and routine. */
(function(){
'use strict';
const CFG=window.LU_CONFIG||{};
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)};
const diff=(a,b)=>Math.round((pd(a)-pd(b))/864e5);
const monday=s=>{const d=pd(s),k=(d.getDay()+6)%7;d.setDate(d.getDate()-k);return ds(d)};
const mmss=x=>Math.floor(x/60)+':'+String(Math.round(x%60)).padStart(2,'0');
const num=v=>{const n=parseFloat(v);return isNaN(n)?null:n};
const uid=()=>Math.random().toString(36).slice(2,9);
const clone=o=>JSON.parse(JSON.stringify(o));
const fmtN=n=>(+n).toLocaleString('en-IN');
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],DL=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const WEEK=[1,2,3,4,5,6,0];
const TZ=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Kolkata'}catch(e){return'Asia/Kolkata'}})();
let today=ds(new Date());
const EXI=Object.fromEntries(LU_EX.map(e=>[e[0],e]));
const EQN={n:'no equipment',d:'dumbbells',b:'barbell',h:'bench',r:'squat rack',c:'machine/cable',p:'pull-up bar',k:'band'};
const RANKS=[[1,'Couch Potato'],[3,'Rookie Lifter'],[5,'Chana Champion'],[7,'Paneer Paladin'],[9,'Soya Samurai'],[11,'Iron Commuter'],[13,'Express Train'],[15,'Core Commander'],[18,'Final Form']];
const BOSSES=['Sir Samosa','The Biryani Baron','Lord Lethargy','Netflix Ninja','Count Couchula','The Dhaba Demon','Pizza Pharaoh','Momo Monarch','Chole-Bhature Colossus','Gulab Jamun Golem','The Scroll Serpent','The Snooze Sultan','Midnight Maggi Monster','Cold Drink Kraken','Petha Phantom','Final boss: Old You'];
const COLORS=['#ff6a1a','#2a55ff','#0f8f55','#d0342c','#8a4dff','#e0a100','#00a3a3','#e0457b'];

/* ================= state & storage ================= */
const LS='levelup-gh-v1';
const S={plan:null,days:{},lifts:{},rewards:[['3','New running shoes'],['6','A new gym t-shirt'],['10','Weekend trip with friends']],t:{},offline:false,draft:{},fired:{},installHidden:false};
function loadLocal(){try{Object.assign(S,JSON.parse(localStorage.getItem(LS)||'{}'))}catch(e){}}
let lsT;function saveLocal(){clearTimeout(lsT);lsT=setTimeout(()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}},250)}
function getKey(k){if(k==='plan')return S.plan;if(k==='rewards')return{list:S.rewards};if(k.startsWith('d:'))return S.days[k.slice(2)];if(k.startsWith('l:'))return S.lifts[k.slice(2)]}
function setKey(k,v){if(k==='plan')S.plan=v;else if(k==='rewards')S.rewards=(v&&v.list)||S.rewards;else if(k.startsWith('d:'))S.days[k.slice(2)]=v;else if(k.startsWith('l:'))S.lifts[k.slice(2)]=v}
const pending=new Set();let flushT;
function put(k){S.t[k]=Date.now();saveLocal();if(me.uid){pending.add(k);clearTimeout(flushT);flushT=setTimeout(flush,800)}if(k.startsWith('d:')||k==='plan')queueScore()}
async function flush(){if(!sb||!me.uid||!pending.size)return;const keys=[...pending];pending.clear();
 const rows=keys.map(k=>({user_id:me.uid,key:k,data:getKey(k)??{},updated_at:new Date(S.t[k]||Date.now()).toISOString()}));
 const{error}=await sb.from('user_data').upsert(rows);if(error){keys.forEach(k=>pending.add(k));setSync('Not synced yet (offline?). Saved on this phone.');clearTimeout(flushT);flushT=setTimeout(flush,15000)}else setSync('Synced')}
addEventListener('online',()=>{if(pending.size)flush()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush();else{const t=ds(new Date());if(t!==today){today=t;cur=t;renderAll()}if(crew)loadCrew()}});
let syncTxt='';function setSync(t){syncTxt=t;const e=$('syncState');if(e)e.textContent=t}

/* ================= supabase ================= */
let sb=null;const me={uid:null,email:null};let profile=null,crew=null,crewData={scores:[],events:[],cheers:[]},rt=null;
const online=()=>!!(CFG.supabaseUrl&&CFG.supabaseAnonKey&&window.supabase);
if(online())sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
async function pull(){let from=0,rows=[];for(;;){const{data,error}=await sb.from('user_data').select('key,data,updated_at').eq('user_id',me.uid).range(from,from+999);if(error)throw error;rows=rows.concat(data);if(data.length<1000)break;from+=1000}
 const remote=new Set();for(const r of rows){remote.add(r.key);const rt=Date.parse(r.updated_at),lt=S.t[r.key]||0;if(rt>=lt){setKey(r.key,r.data);S.t[r.key]=rt}else pending.add(r.key)}
 const all=['plan','rewards',...Object.keys(S.days).map(d=>'d:'+d),...Object.keys(S.lifts).map(l=>'l:'+l)];for(const k of all)if(!remote.has(k)&&getKey(k)!=null){S.t[k]=S.t[k]||Date.now();pending.add(k)}
 saveLocal();if(pending.size)flush()}
async function loadProfile(){const{data}=await sb.from('profiles').select('*').eq('id',me.uid).maybeSingle();profile=data;
 if(!profile){const name=(S.plan&&S.plan.answers&&S.plan.answers.name)||(me.email||'Player').split('@')[0];const color=COLORS[Math.floor(Math.random()*COLORS.length)];const r=await sb.from('profiles').insert({id:me.uid,name:name.slice(0,30),color}).select().single();profile=r.data||{id:me.uid,name,color,crew_id:null}}
 if(profile.crew_id){const{data:c}=await sb.from('crews').select('*').eq('id',profile.crew_id).maybeSingle();crew=c}else crew=null}
async function saveProfile(p){Object.assign(profile,p);await sb.from('profiles').update({name:profile.name,color:profile.color}).eq('id',me.uid);queueScore()}

/* ================= plan helpers ================= */
const P=()=>S.plan,TG=()=>S.plan.targets,HIDE=()=>!!(S.plan&&S.plan.targets.hide);
const weekOf=s=>diff(s,P().start)<0?0:Math.floor(diff(s,P().start)/7)+1;
function exInfo(it){if(it.cx)return{name:it.name,type:it.type||'r',step:it.step??2.5,cue:it.cue||'Your own exercise',pat:'custom',eq:''};const e=EXI[it.ex]||['?','Unknown exercise','n','core',1,'r',null,null,0,'',''];return{name:e[1],type:e[5],step:e[8]||2.5,cue:e[9],pat:e[3],eq:e[2]}}
function cardioOf(){const w=P().workouts.CARDIO;return w&&LU_CARDIO[w.cardio]?LU_CARDIO[w.cardio]:null}
function cardioSession(s,i){const C=cardioOf();if(!C)return null;const w=Math.max(1,weekOf(s));const b=C.blocks.find(x=>w<=x[0])||C.blocks[C.blocks.length-1];return b[1+Math.min(i,b.length-2)]}
const CHALLENGES=[['20 push-ups anywhere (break them up)','dumbbell'],['Take the stairs every time today','steps'],['10-minute walk after dinner','steps'],['No sugar in your chai or coffee today','no'],['2 glasses of water before 11 am','drop'],['10 minutes of stretching before bed','moon'],['Add a fruit to every meal','bowl'],['1 minute of plank, in any number of sets','target'],['High-five 3 crew posts','users'],['Phone away for the first 30 min after waking','phone'],['Eat one meal without your phone','bowl'],['Hit 2,000 extra steps on top of your goal','steps'],['Cook or prep one healthy meal yourself','pot'],['30 squats while the kettle boils','dumbbell'],['5 minutes of slow breathing (4 in, 6 out)','smile'],['Try one new vegetable or dal today','bowl'],['Sit less: stand up every hour at work','bolt'],['Go to bed 15 minutes earlier','bed']];
function dailyChallenge(s){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;const c=CHALLENGES[h%CHALLENGES.length];return{id:'dc',name:'Daily challenge: '+c[0],xp:20,ic:c[1],gold:1}}
function dayQuests(s){if(!P())return[];const g=pd(s).getDay(),sc=P().sch[g]||{},L=[],train=!!(sc.w||sc.c!=null);
 if(sc.w&&P().workouts[sc.w])L.push({id:'w',name:'Workout: '+P().workouts[sc.w].name,xp:50,ic:'dumbbell',auto:'Log your sets on Train'});
 if(sc.c!=null&&cardioOf())L.push({id:'c',name:'Cardio: '+cardioSession(s,sc.c),xp:50,ic:'run',auto:'Log a run or activity on Train'});
 const Q=P().quests||[];
 for(const q of Q)if((q.days||[]).includes(g))L.push({...q,name:q.id==='protein'?'Protein '+TG().protein+' g':q.id==='steps'?fmtN(TG().steps)+'+ steps':q.id==='photo'?(train?'Photo proof: gym or workout':'Photo proof: your walk or a healthy meal'):q.name,ic:q.id==='photo'?'camera':q.ic});
 if(!Q.some(q=>q.id==='photo'))L.push({id:'photo',name:train?'Photo proof: gym or workout':'Photo proof: your walk or a healthy meal',xp:20,ic:'camera'});
 L.push(dailyChallenge(s));
 return L}
const isPerfect=s=>{const d=S.days[s];if(!d)return false;const Q=dayQuests(s);return Q.length>0&&Q.every(q=>d.q&&d.q[q.id])&&mealsOf().every(m=>d.m&&d.m[m.id])};
const mealsOf=()=>(P()&&P().meals)||[];
const day=s=>S.days[s]||(S.days[s]={q:{},m:{},water:0,crav:0,slip:0,tok:0});
const saveDay=s=>put('d:'+s);
const foodT=s=>{const f=(S.days[s]&&S.days[s].food)||[];return{k:f.reduce((a,x)=>a+(+x.k||0),0),p:f.reduce((a,x)=>a+(+x.p||0),0),n:f.length}};
function dayXp(s){const d=S.days[s];if(!d||!P())return 0;let x=0;
 for(const q of dayQuests(s))if(d.q&&d.q[q.id])x+=q.xp;
 for(const m of mealsOf())if(d.m&&d.m[m.id])x+=8;
 if((d.water||0)>=TG().water)x+=10;x+=15*Math.min(5,d.crav||0);if(d.w)x+=5;if(d.run&&d.run.km)x+=10;
 if(foodT(s).n>=3)x+=10;if(d.act&&d.act.length)x+=10;if(d.sl!=null||d.mood||d.note)x+=5;if(isPerfect(s))x+=25;x+=(d.chest||0);return x}
/* tick quests automatically from what was logged */
function autoSync(s,quiet){if(!P())return[];const d=day(s),G=TG(),done=[],set=(id,ok,label,kind)=>{const o=kind==='m'?d.m:d.q;if(ok&&!o[id]){o[id]=true;done.push(label)}};
 const g=pd(s).getDay(),sc=P().sch[g]||{},Q=dayQuests(s),has=id=>Q.some(q=>q.id===id);
 if(sc.w&&P().workouts[sc.w]){const its=P().workouts[sc.w].items,logged=its.filter(it=>((S.lifts[it.ex]||{}).h||[]).some(x=>x.d===s)).length;set('w',its.length&&logged>=Math.min(3,its.length),'Workout','q')}
 if(sc.c!=null)set('c',!!(d.run&&d.run.km)||(d.act||[]).reduce((a,x)=>a+(+x.min||0),0)>=20,'Cardio','q');
 if(has('protein'))set('protein',foodT(s).p>=G.protein,'Protein','q');
 if(has('steps'))set('steps',d.steps!=null&&d.steps>=G.steps,'Steps','q');
 if(has('sleep'))set('sleep',d.sl!=null&&d.sl>=G.sleep-0.5,'Sleep','q');
 set('photo',!!(d.photo||d.pht),'Photo proof','q');
 const f=d.food||[];for(const m of mealsOf())set(m.id,f.some(x=>x.s===m.id&&!x.x),m.name,'m');
 if(done.length&&!quiet){toast('Auto-completed: '+done.join(', '));}
 return done}

const allDates=()=>Object.keys(S.days).sort();
const totalXp=()=>{const A=allDates();return A.reduce((a,s)=>a+dayXp(s),0)+[...new Set(A.map(monday))].reduce((a,m)=>a+weekBonus(m),0)};
const lvlAt=n=>150*n*(n-1)/2;
function level(x){let n=1;while(lvlAt(n+1)<=x)n++;return n}
const rankOf=n=>RANKS.filter(r=>r[0]<=n).pop()[1];
function streak(){let s=dayXp(today)>=100?today:addD(today,-1),c=0,miss=0;for(let i=0;i<500;i++){if(dayXp(s)>=100){c++;miss=0}else{miss++;if(miss>=2||(c===0&&i>0))break}s=addD(s,-1)}return c}
function avg7(s){const v=[];for(let i=0;i<7;i++){const d=S.days[addD(s,-i)];if(d&&d.w)v.push(d.w)}return v.length?v.reduce((a,b)=>a+b)/v.length:null}
function curAvg(){const ws=allDates().filter(s=>S.days[s].w);return ws.length?avg7(ws[ws.length-1]):null}
const lostNow=()=>{const a=curAvg();return a?TG().startW-a:0};
function weekXp(s){const m=monday(s);let x=0;for(let i=0;i<7;i++)x+=dayXp(addD(m,i));return x+weekBonus(m)}
function tokensUsed(s){const m=monday(s);let t=0;for(let i=0;i<7;i++){const d=S.days[addD(m,i)];if(d)t+=d.tok||0}return t}

/* ================= fx ================= */
const RM=matchMedia('(prefers-reduced-motion: reduce)');
let tt;function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2100)}
function pop(e,t){if(RM.matches||!e||e.clientX==null)return;const s=document.createElement('span');s.className='pop';s.textContent=t;s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';document.body.appendChild(s);setTimeout(()=>s.remove(),950)}
function confetti(){if(RM.matches)return;const c=$('fx'),x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight,C=['#ff6a1a','#2a55ff','#ffc21a','#0f8f55','#ff4a3d'];
 const Pt=Array.from({length:110},()=>({x:W/2,y:H*.35,vx:(Math.random()-.5)*12,vy:-Math.random()*12-4,r:Math.random()*6+3,c:C[Math.random()*5|0],a:Math.random()*6}));let t=0;
 (function f(){t++;x.clearRect(0,0,W,H);for(const p of Pt){p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.a+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()}if(t<90)requestAnimationFrame(f);else x.clearRect(0,0,W,H)})()}
function modal(html,onOpen){const d=$('dlg');$('dlgBody').innerHTML='<button class="dx" id="dlgX" aria-label="Close">×</button>'+html;$('dlgX').onclick=closeModal;try{d.showModal()}catch(e){d.setAttribute('open','')}onOpen&&onOpen(d);return d}
function closeModal(){$('dlg').close()}
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg')&&!(typeof runActive==='function'&&runActive()))closeModal()});

/* ================= screens ================= */
function screen(id){for(const s of['auth','onb','sum','app'])$(s).hidden=s!==id;scrollTo(0,0)}

/* ---------- auth ---------- */
let authMode='in';
function renderAuth(msg){screen('auth');
 $('auth').innerHTML=`<div class="hero"><div class="logo">${ic('flame')}</div><h1>Level Up</h1><p>Train, eat well and compete with your crew.</p></div>
 <div class="wrap narrow">${(CFG.providers||[]).length?`<div class="card">${(CFG.providers||[]).map(p=>`<button class="btn w oauth" data-oa="${esc(p)}">${p==='google'?'<span class="gl-g">G</span>':ic('user')} Continue with ${p==='google'?'Google':p==='github'?'GitHub':esc(p)}</button>`).join('')}${isIOS()&&isStandalone()?'<p class="mut">On an installed iPhone app, Google sign-in may open Safari. If it does, sign in with email here instead.</p>':''}</div><p class="mut center">or use email</p>`:''}<div class="card"><div class="row seg"><button class="pill ${authMode==='in'?'on':''}" data-am="in">Sign in</button><button class="pill ${authMode==='up'?'on':''}" data-am="up">Create account</button></div>
 <form id="authF"><label class="f" for="aE">Email</label><input id="aE" type="email" autocomplete="email" required>
 <label class="f" for="aP">Password (8+ characters)</label><input id="aP" type="password" minlength="8" autocomplete="${authMode==='in'?'current-password':'new-password'}" required>
 <button class="btn w" type="submit">${authMode==='in'?'Sign in':'Create account'}</button></form>
 <div class="mut" id="aMsg" role="status" style="margin-top:10px">${esc(msg||'')}</div>
 ${authMode==='in'?'<button class="link" id="aForgot">Forgot password?</button>':''}</div>
 <button class="link" id="aOff">Use without an account (no crew, saved on this phone only)</button></div>`;
 $('auth').querySelectorAll('[data-am]').forEach(b=>b.onclick=()=>{authMode=b.dataset.am;renderAuth()});
 $('auth').querySelectorAll('[data-oa]').forEach(b=>b.onclick=async()=>{b.disabled=true;const{error}=await sb.auth.signInWithOAuth({provider:b.dataset.oa,options:{redirectTo:location.origin+location.pathname}});if(error){b.disabled=false;$('aMsg').textContent=error.message}});
 $('aOff').onclick=()=>{S.offline=true;saveLocal();afterAuth()};
 if($('aForgot'))$('aForgot').onclick=async()=>{const e=$('aE').value.trim();if(!e){$('aMsg').textContent='Type your email first.';return}const{error}=await sb.auth.resetPasswordForEmail(e,{redirectTo:location.origin+location.pathname});$('aMsg').textContent=error?error.message:'Check your email for a reset link.'};
 $('authF').onsubmit=async ev=>{ev.preventDefault();const e=$('aE').value.trim(),p=$('aP').value;$('aMsg').textContent='Please wait…';
  const r=authMode==='in'?await sb.auth.signInWithPassword({email:e,password:p}):await sb.auth.signUp({email:e,password:p});
  if(r.error){$('aMsg').textContent=r.error.message;return}
  if(!r.data.session){$('aMsg').textContent='Account created. Check your email to confirm it, then sign in.';authMode='in';return}
  me.uid=r.data.session.user.id;me.email=r.data.session.user.email;S.offline=false;afterAuth()}}

/* ---------- onboarding ---------- */
let qi=0;
const visibleQ=()=>LU_Q.filter(q=>!(q.skip&&q.skip(S.draft)));
function renderOnb(){screen('onb');const L=visibleQ();qi=Math.max(0,Math.min(qi,L.length-1));const q=L[qi],a=S.draft;
 if(a[q.id]==null&&q.def)a[q.id]=q.def(a);
 if(q.t==='multi'&&a[q.id]!=null&&!Array.isArray(a[q.id]))a[q.id]=[a[q.id]];
 const opts=typeof q.o==='function'?q.o(a):q.o;let body='';
 if(q.t==='choice')body=`<div class="opts">${opts.map(([v,l])=>`<button class="opt ${a[q.id]===v?'on':''}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`;
 else if(q.t==='multi')body=`<div class="opts">${opts.map(([v,l])=>`<button class="opt ${(a[q.id]||[]).includes(v)?'on':''}" data-mv="${esc(v)}">${ic((a[q.id]||[]).includes(v)?'check':'plus')} ${esc(l)}</button>`).join('')}</div>`;
 else if(q.t==='num')body=`<div class="inp"><input id="qIn" type="number" inputmode="decimal" step="${q.step||1}" min="${q.min}" max="${q.max}" value="${esc(a[q.id]??'')}"><span class="unit">${q.u||''}</span></div>`;
 else if(q.t==='text')body=`<input id="qIn" maxlength="40" placeholder="${esc(q.ph||'')}" value="${esc(a[q.id]??'')}">`;
 else if(q.t==='time')body=`<input id="qIn" type="time" value="${esc(a[q.id]??'')}">`;
 else if(q.t==='range')body=`<div class="g2"><div><label class="f" for="qA">Start</label><input id="qA" type="time" value="${esc((a[q.id]||[])[0]||'')}"></div><div><label class="f" for="qB">End</label><input id="qB" type="time" value="${esc((a[q.id]||[])[1]||'')}"></div></div><button class="link" id="qClear">No fixed hours</button>`;
 $('onb').innerHTML=`<div class="wrap"><div class="qtop"><button class="x" id="qBack" aria-label="Back" ${qi===0?'disabled':''}>‹</button><div class="bar"><i style="width:${Math.round((qi+1)/L.length*100)}%"></i></div><span class="mut">${qi+1}/${L.length}</span></div>
 <div class="card qcard"><h2>${esc(q.q)}</h2>${q.hint?`<p class="mut">${esc(q.hint)}</p>`:''}${body}<div class="mut" id="qErr" role="alert"></div>
 ${q.t==='choice'?'':`<button class="btn w" id="qNext">${qi===L.length-1?'See my plan':'Next'}</button>`}</div>
 <p class="mut center">One question at a time. You can change everything later.</p></div>`;
 const next=()=>{const L2=visibleQ();if(qi>=L2.length-1){finishOnb();return}qi++;saveLocal();renderOnb()};
 $('qBack').onclick=()=>{qi--;renderOnb()};
 $('onb').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{a[q.id]=b.dataset.v;b.classList.add('on');setTimeout(next,120)});
 $('onb').querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{let v=a[q.id]||[];const x=b.dataset.mv;if(x==='none')v=v.includes('none')?[]:['none'];else{v=v.filter(y=>y!=='none');v=v.includes(x)?v.filter(y=>y!==x):[...v,x];if(q.max&&v.length>q.max)v=v.slice(-q.max)}a[q.id]=v;renderOnb()});
 if($('qClear'))$('qClear').onclick=()=>{a[q.id]=null;next()};
 const nb=$('qNext');if(nb)nb.onclick=()=>{
  if(q.t==='num'){const v=num($('qIn').value);if(v==null||v<q.min||v>q.max){$('qErr').textContent=`Enter a number between ${q.min} and ${q.max}.`;return}a[q.id]=v}
  else if(q.t==='text'){const v=$('qIn').value.trim();if(q.req&&!v){$('qErr').textContent='Please fill this in.';return}a[q.id]=v}
  else if(q.t==='time'){const v=$('qIn').value;if(q.req&&!v){$('qErr').textContent='Pick a time.';return}a[q.id]=v}
  else if(q.t==='range'){const x=$('qA').value,y=$('qB').value;a[q.id]=x&&y?[x,y]:null}
  else if(q.t==='multi'&&q.req&&!(a[q.id]||[]).length){$('qErr').textContent='Pick at least one.';return}
  else if(q.t==='multi'&&q.id==='focus'&&!(a.focus||[]).length)a.focus=['full'];
  next()};
 const inp=$('qIn');if(inp){inp.focus();inp.onkeydown=e=>{if(e.key==='Enter')nb&&nb.click()}}}
let draftPlan=null;
function finishOnb(){const a=S.draft;['cond','safety','extras','struggle'].forEach(k=>a[k]=a[k]||[]);a.focus=a.focus&&a.focus.length?a.focus:['full'];
 draftPlan=LU_generatePlan(a);renderSummary(draftPlan)}
function renderSummary(p){screen('sum');const T=p.targets,a=p.answers,H=T.hide;
 const sched=WEEK.map(d=>{const s=p.sch[d]||{};return`<div class="sd ${s.w||s.c!=null?'on':''}"><b>${DN[d]}</b><span>${s.w?esc(p.workouts[s.w].name):s.c!=null?'Cardio':'Rest'}</span>${s.w&&s.c!=null?'<span>+ cardio</span>':''}</div>`}).join('');
 const goalTxt=T.weeks?`About ${T.rate} kg a week, so roughly <b>${T.weeks} weeks</b> to ${T.goalW} kg.`:LU_mainGoal(a)==='muscle'?'A small surplus to build muscle with as little fat gain as possible.':'Calories set to maintain while you get fitter.';
 $('sum').innerHTML=`<div class="hero"><div class="logo">${ic('star')}</div><h1>${esc(a.name||'Your')}'s plan</h1><p>Built from your answers. Every number can be edited later in Me → Plan.</p></div><div class="wrap">
 ${p.notes.safety.length>1||H?`<div class="card warn">${p.notes.safety.map(x=>`<p>${ic('shield')} ${esc(x)}</p>`).join('')}</div>`:''}
 ${H?'':`<div class="card"><div class="sec">${ic('target')}Daily targets</div><div class="tiles">
  <div>${ic('bolt')}<b>${fmtN(T.kcal)}</b><span>kcal</span></div><div>${ic('bowl')}<b>${T.protein} g</b><span>protein</span></div><div>${ic('drop')}<b>${T.water/4} L</b><span>water</span></div><div>${ic('steps')}<b>${fmtN(T.steps)}</b><span>steps</span></div><div>${ic('moon')}<b>${T.sleep} h</b><span>sleep</span></div><div>${ic('list')}<b>${T.fiber} g</b><span>fibre</span></div></div>
  <p class="mut">Your body burns about ${fmtN(T.bmr)} kcal at rest and ${fmtN(T.tdee)} kcal on a normal day (estimate). ${goalTxt} Fat ~${T.fat} g, carbs ~${T.carbs} g.</p>${T.notes.map(n=>`<p class="mut">${esc(n)}</p>`).join('')}</div>`}
 <div class="card"><div class="sec">${ic('cal')}Your week</div><div class="sched">${sched}</div>
  ${p.workouts.CARDIO?`<p class="mut">${ic('run')} Cardio program: <b>${esc(p.workouts.CARDIO.name)}</b>. This week: ${esc(LU_CARDIO[p.workouts.CARDIO.cardio].blocks[0][1])}.</p>`:''}</div>
 <div class="card"><div class="sec">${ic('dumbbell')}Workouts</div>${Object.entries(p.workouts).filter(([k])=>k!=='CARDIO').map(([k,w])=>`<details><summary><b>${esc(w.name)}</b> · ${w.items.length} exercises</summary><ul>${w.items.map(it=>{const e=exInfo(it);return`<li>${esc(e.name)}: ${it.sets} × ${esc(it.reps)}${e.type==='t'?' s':''}${it.w?` · start ${it.w} kg`:''}</li>`}).join('')}</ul></details>`).join('')}
  <p class="mut">Starting weights are estimates. The app suggests your next weight after each session.</p></div>
 <div class="card"><div class="sec">${ic('bowl')}Meals (${esc({veg:'vegetarian',egg:'vegetarian + eggs',nonveg:'non-veg',vegan:'vegan',jain:'Jain'}[p.diet]||'')})</div>${p.meals.map(m=>`<p><b>${esc(m.name)}</b>${H?'':` · ~${m.k} kcal, ${m.p} g protein`}<br><span class="mut">${esc(m.opts.slice(0,2).join(' · '))}</span></p>`).join('')}${a.allergy?`<p class="mut">Avoiding: ${esc(a.allergy)}. Swap any idea that contains it.</p>`:''}</div>
 <div class="card"><div class="sec">${ic('pot')}Meal prep${p.prep.day>=0?' · '+DL[p.prep.day]:''}</div><ol>${p.prep.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div>
 ${p.notes.health.length?`<div class="card"><div class="sec">${ic('shield')}For your health</div>${p.notes.health.map(x=>`<p class="mut">${esc(x)}</p>`).join('')}</div>`:''}
 <div class="card"><div class="sec">${ic('bolt')}Staying consistent</div>${p.notes.tips.map(x=>`<p class="mut">${esc(x)}</p>`).join('')}</div>
 <div class="card"><div class="sec">${ic('bell')}${p.reminders.length} reminders ready</div><p class="mut">${esc(p.reminders.slice(0,5).map(r=>r.time+' '+r.title).join(' · '))}…</p><p class="mut">Turn them on in Me → Reminders.</p></div>
 <button class="btn w big2" id="sGo">Start my plan</button><button class="link center" id="sBack">Change my answers</button></div>`;
 $('sGo').onclick=async()=>{S.plan=draftPlan||p;put('plan');if(sb&&me.uid){if(profile&&a.name&&profile.name!==a.name)await saveProfile({name:a.name.slice(0,30)});syncReminders()}confetti();enterApp()};
 $('sBack').onclick=()=>{qi=0;renderOnb()}}

/* ================= app shell ================= */
let tab='today',cur=today,booted=false;
function enterApp(){screen('app');show(tab);booted=true;const j=new URLSearchParams(location.search).get('join');if(j&&sb&&me.uid&&!crew){tab='crew';show('crew');joinCrew(j)}}
function show(p){tab=p;document.querySelectorAll('#app .panel').forEach(x=>x.hidden=x.id!=='p-'+p);document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.p===p));renderTab();scrollTo(0,0)}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.p));
const R={today:renderToday,food:renderFood,train:renderTrain,crew:renderCrew,me:renderMe};
function renderTab(){R[tab]()}
function renderAll(){if($('app').hidden)return;renderHeader();renderTab()}

/* ---------- header ---------- */
let prevLvl=null;
function renderHeader(){const x=totalXp(),n=level(x),a=lvlAt(n),b=lvlAt(n+1);
 if(prevLvl!=null&&n>prevLvl&&booted){confetti();if(!$('dlg').open)modal(`<div class="lvup"><div class="lvbig">${n}</div><h2>Level up!</h2><p>You're now a <b>${esc(rankOf(n))}</b>.</p><p class="mut">${n<RANKS[RANKS.length-1][0]?'Next rank: '+esc((RANKS.find(r=>r[0]>n)||[0,''])[1])+' at level '+(RANKS.find(r=>r[0]>n)||[0])[0]:'Top rank. Legend.'}</p><button class="dbtn pri" onclick="this.closest('dialog').close()">Let's go</button></div>`);else toast('LEVEL UP! Level '+n);postEvent('level','reached level '+n+' ('+rankOf(n)+')')}prevLvl=n;
 $('lvN').textContent=n;$('rank').textContent=rankOf(n);$('xpFill').style.width=((x-a)/(b-a)*100)+'%';$('xpTxt').textContent=(x-a)+' / '+(b-a)+' XP to level '+(n+1);
 $('hStreak').textContent=streak();$('hLost').textContent=HIDE()?'–':Math.max(0,lostNow()).toFixed(1);
 const w=weekOf(today);$('hWeek').textContent='Wk '+w;
 const bi=Math.max(0,w-1)%BOSSES.length;let hp,max,txt;
 if(crew&&crewData.scores.length){const ms=monday(today),members=crewData.scores.length;max=TG().bossHp*members;const dmg=crewData.scores.reduce((s,r)=>s+(r.week_start===ms?r.week_xp:0),0);hp=Math.max(0,max-dmg);txt=hp?`${fmtN(hp)} HP left. ${members} of you are hitting it together.`:'Crew defeated the boss this week!'}
 else{max=TG().bossHp;hp=Math.max(0,max-weekXp(today));txt=hp?hp+' HP left. Every XP you earn this week hits it.':'Boss defeated this week!'}
 $('bossName').textContent=(crew?'Crew boss: ':'')+BOSSES[bi];$('bossHp').style.width=(hp/max*100)+'%';$('bossTxt').textContent=txt}

/* ---------- today ---------- */
const dirty=new Set();document.addEventListener('input',e=>{if(e.target.closest('#p-today'))dirty.add(e.target.id)});
const dayLbl=s=>s===today?'Today':s===addD(today,-1)?'Yesterday':pd(s).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
const setBar=(el,v,goal,cap)=>{const r=goal?v/goal:0;el.style.width=Math.min(100,r*100)+'%';el.className=cap&&r>1.05?'over':r>=.95?'ok':''};
let lastXp={};
function installCard(){if(isStandalone()||S.installHidden)return'';const ios=isIOS();
 return`<div class="card inst"><div class="sec">${ic('phone')}Install Level Up</div>${ios?`<p>In <b>Safari</b>, tap ${ic('share')} <b>Share</b>, then <b>Add to Home Screen</b>. Open it from the new icon to get reminders.</p>`:deferredPrompt?'<button class="btn w" id="instBtn">Install app</button>':`<p>In <b>Chrome</b>, tap <b>⋮</b> then <b>Install app</b> or <b>Add to Home screen</b>.</p>`}<button class="link" id="instHide">Hide this</button></div>`}
function renderToday(){const P_=P();
 $('p-today').innerHTML=`${installCard()}<div class="dnav"><button id="dPrev" aria-label="Previous day">‹</button><div><h2 id="dTitle"></h2><div class="mut center" id="dSub"></div></div><button id="dNext" aria-label="Next day">›</button></div>
 ${pushCard()}<div class="tgrid"><div class="tcol">
 <div class="card"><div class="week" id="week"></div><div class="xpc"><div class="ringw"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="rb" cx="60" cy="60" r="50"/><circle class="ra" id="xpArc" cx="60" cy="60" r="50" stroke-dasharray="314.16" stroke-dashoffset="314.16"/></svg><div class="ringin"><div><b id="dayXp">0</b><span>/ 100 XP</span></div></div></div>
 <div class="mac"><div id="dayWin" class="win"></div>${HIDE()?'<div class="mut">Regular meals, movement and sleep win the day.</div>':`<div><div class="mut">${ic('bolt')}<span id="tKcalT"></span></div><div class="bar"><i id="tKcal"></i></div></div><div><div class="mut">${ic('bowl')}<span id="tProtT"></span></div><div class="bar"><i id="tProt"></i></div></div>`}</div></div></div>
 <div class="card"><div class="sec">${ic('star')}Quests</div><div id="quests"></div></div>
 <div id="chestBox"></div>
 <div class="card"><div class="sec">${ic('bowl')}Meals on plan</div><div id="meals"></div></div>
 <div id="weekBox"></div>
 </div><div class="tcol">
 <div class="card photo"><div class="sec">${ic('camera')}Photo proof <span class="xp" style="margin-left:auto">+20</span></div><div id="phBox"></div>
  <label class="btn w phbtn" for="phIn">${ic('camera')} <span id="phLbl">Take or upload a photo</span></label><input id="phIn" type="file" accept="image/*" capture="environment" hidden>
  ${crew?'<label class="chk"><input type="checkbox" id="phShare" checked> Share with my crew</label>':''}</div>
 <div class="card"><div class="sec bl">${ic('drop')}Water</div><div class="wtop"><button class="wbtn m" id="wMinus" aria-label="Remove a glass">−</button><div class="wbig"><b id="wCount"></b><span class="mut" id="waterTxt"></span></div><button class="wbtn" id="wPlus" aria-label="Add a glass">+</button></div><div class="water" id="water"></div></div>
 <div class="acts"><button class="act run" id="runBtn">${ic('run')} Track a run</button><button class="act sos" id="sosBtn">${ic('shield')} Craving SOS</button></div>
 <div class="card"><div class="row sb"><div><div class="sec">${ic('shield')}Cravings beaten</div><div class="big" id="cravN">0</div></div><div><div class="sec">${ic('coin')}Treat tokens</div><div class="row" id="coins"></div></div></div><div class="mut">A treat token is a planned treat. It never breaks your streak.</div></div>
 <div class="card"><div class="sec">${ic('note')}Daily log</div><div class="g2">
  ${HIDE()?'':`<div><label class="f" for="wIn">${ic('scale')} Morning weight (kg)</label><input id="wIn" type="number" inputmode="decimal" step="0.1"></div>`}
  <div><label class="f" for="stIn">${ic('steps')} Steps</label><input id="stIn" type="number" inputmode="numeric"></div>
  <div><label class="f" for="slIn">${ic('moon')} Sleep (hours)</label><input id="slIn" type="number" inputmode="decimal" step="0.25"></div>
  ${HIDE()?'':`<div><label class="f" for="waistIn">${ic('tape')} Waist (cm)</label><input id="waistIn" type="number" inputmode="decimal" step="0.5"></div>`}</div>
  ${P_.sex==='female'?`<label class="chk"><input type="checkbox" id="perIn"> On my period today <span class="mut">(explains water-weight jumps)</span></label>`:''}
  <label class="f">${ic('smile')} Mood</label><div class="scale" id="mood"></div><label class="f">${ic('bolt')} Energy</label><div class="scale" id="energy"></div>
  <label class="f" for="noteIn">Notes</label><textarea id="noteIn" maxlength="600" placeholder="What helped? What got in the way?"></textarea><button class="btn w" id="logSave">Save daily log</button></div>
 </div></div>`;
 fillToday();bindToday()}
function fillToday(){const d=day(cur);
 $('dTitle').textContent=dayLbl(cur);$('dSub').textContent=pd(cur).toLocaleDateString('en-IN',{day:'numeric',month:'short'})+' · Week '+weekOf(cur);$('dNext').disabled=cur>=today;
 const qh=(list,obj,key)=>list.map(q=>`<button class="q${obj[q.id]?' done':''}${q.gold?' gold':''}" data-k="${key}" data-id="${esc(q.id)}" aria-pressed="${!!obj[q.id]}"><span class="box"></span><span class="qi">${ic(q.ic||'star')}</span><span class="t">${esc(q.name)}${q.auto&&!obj[q.id]?`<small>${esc(q.auto)}</small>`:''}</span><span class="xp">+${q.xp}</span></button>`).join('');
 const DQ=dayQuests(cur);$('quests').innerHTML=DQ.length?qh(DQ,d.q,'q'):'<div class="mut">Rest day. Light walk and stretch.</div>';
 $('meals').innerHTML=qh(mealsOf().map(m=>({id:m.id,name:m.name+(HIDE()?'':' · ~'+m.k+' kcal'),xp:8,ic:'bowl'})),d.m,'m');
 const W=+TG().water;$('water').innerHTML=Array.from({length:W},(_,i)=>`<button class="gl" data-wi="${i}" aria-label="Glass ${i+1}"><svg viewBox="0 0 24 30"><path class="gf" d="M4.2 9h15.6l-1.6 18.2a1 1 0 0 1-1 .8H6.8a1 1 0 0 1-1-.8z"/><path class="go" d="M3 2h18l-2 25.3a1 1 0 0 1-1 .7H6a1 1 0 0 1-1-.7z"/></svg></button>`).join('');waterUI();
 $('cravN').textContent=d.crav||0;const used=tokensUsed(cur),Tk=+TG().tokens;$('coins').innerHTML=Array.from({length:Tk},(_,i)=>`<span class="coin${i<used?' used':''}">T</span>`).join('')+(used>Tk?`<span class="mut">+${used-Tk}</span>`:'');
 phUI();const fill=(id,v)=>{const e=$(id);if(e&&document.activeElement!==e&&!dirty.has(id))e.value=v??''};fill('wIn',d.w);fill('stIn',d.steps);fill('slIn',d.sl);fill('waistIn',d.waist);fill('noteIn',d.note);if($('perIn'))$('perIn').checked=!!d.per;
 for(const k of['mood','energy'])$(k).innerHTML=[1,2,3,4,5].map(n=>`<button data-sc="${k}" data-v="${n}" class="${d[k]===n?'on':''}" aria-label="${k} ${n} of 5">${n}</button>`).join('');
 todayStats()}
function todayStats(){if(tab!=='today'||!$('dayXp'))return renderHeader();const qx=dayXp(cur),prev=lastXp[cur];lastXp[cur]=qx;$('dayXp').textContent=qx;
 const a=$('xpArc');a.style.strokeDashoffset=314.16*(1-Math.min(1,qx/100));a.classList.toggle('won',qx>=100);
 $('dayWin').innerHTML=isPerfect(cur)?ic('crown')+' PERFECT DAY! +25 bonus':qx>=100?ic('flame')+' Day won! Go for a perfect day':esc((100-qx)+' XP to win the day');$('dayWin').classList.toggle('ok',qx>=100);
 if(prev!=null&&prev<qx&&isPerfect(cur)&&!(day(cur).ev||{}).perfect){const d=day(cur);d.ev={...(d.ev||{}),perfect:1};confetti();toast('PERFECT DAY! +25 bonus XP');if(cur===today)postEvent('perfect','had a PERFECT DAY')}
 if(prev!=null&&prev<100&&qx>=100){confetti();toast('Day won! Streak +1');const d=day(cur);if(cur===today&&!(d.ev||{}).won){d.ev={...(d.ev||{}),won:1};postEvent('won','won the day ('+qx+' XP)')}}
 if(!HIDE()){const ft=foodT(cur);$('tKcalT').textContent='Calories '+ft.k+' / '+TG().kcal;$('tProtT').textContent='Protein '+Math.round(ft.p)+' / '+TG().protein+' g';setBar($('tKcal'),ft.k,TG().kcal,true);setBar($('tProt'),ft.p,TG().protein)}
 const m=monday(cur),L=['M','T','W','T','F','S','S'];
 $('week').innerHTML=L.map((n,i)=>{const s=addD(m,i),x=dayXp(s);return`<button class="wd ${x>=100?'won':x>0?'part':''}${s===cur?' now':''}" data-go="${s}" ${s>today?'disabled':''} aria-label="${s}: ${x} XP"><i>${x>=100?ic('flame'):x>0?'<small>'+x+'</small>':''}</i>${n}</button>`}).join('');
 if($('chestBox')){$('chestBox').innerHTML=chestCard();const cb=$('chestBtn');if(cb)cb.onclick=openChest}if($('weekBox'))$('weekBox').innerHTML=weeklyCard();
 renderHeader()}
function waterUI(){const d=day(cur),n=d.water||0,W=+TG().water;[...$('water').children].forEach((g,i)=>g.classList.toggle('f',i<n));$('wCount').textContent=n+' / '+W;$('waterTxt').textContent=(n/4)+' L of '+(W/4)+' L'}
function setWater(n,e){buzz(8);const d=day(cur),was=d.water||0,W=+TG().water;n=Math.max(0,Math.min(W,n));if(n===was)return;d.water=n;waterUI();const c=$('wCount');c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump');if(n>=W&&was<W){pop(e,'+10 XP');toast('Water goal done!')}todayStats();saveDay(cur)}
function bindToday(){
 $('dPrev').onclick=()=>{cur=addD(cur,-1);dirty.clear();fillToday()};$('dNext').onclick=()=>{if(cur<today){cur=addD(cur,1);dirty.clear();fillToday()}};
 $('wPlus').onclick=e=>setWater((day(cur).water||0)+1,e);$('wMinus').onclick=e=>setWater((day(cur).water||0)-1,e);
 $('sosBtn').onclick=openSOS;$('runBtn').onclick=openRunTracker;if($('pushQuick'))$('pushQuick').onclick=enablePush;if($('pushHide'))$('pushHide').onclick=()=>{S.pushHidden=true;saveLocal();renderToday()};$('phIn').onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)savePhoto(f)};
 if($('instHide'))$('instHide').onclick=()=>{S.installHidden=true;saveLocal();renderToday()};
 if($('instBtn'))$('instBtn').onclick=async()=>{deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;renderToday()};
 $('logSave').onclick=()=>{const d=day(cur),w=$('wIn')?num($('wIn').value):d.w,st=num($('stIn').value),sl=num($('slIn').value),wa=$('waistIn')?num($('waistIn').value):d.waist;
  if(w!=null&&!(w>25&&w<300)){toast('Weight looks off (kg)');return}
  d.w=w!=null?Math.round(w*10)/10:null;d.steps=st;d.sl=sl;d.waist=wa;d.note=$('noteIn').value.slice(0,600);if($('perIn'))d.per=$('perIn').checked;
  autoSync(cur);saveDay(cur);dirty.clear();document.activeElement.blur();toast('Daily log saved');fillToday()}}
document.addEventListener('click',e=>{
 const q=e.target.closest('#p-today .q');if(q){const d=day(cur),o=q.dataset.k==='q'?d.q:d.m,id=q.dataset.id;o[id]=!o[id];q.classList.toggle('done',o[id]);q.setAttribute('aria-pressed',o[id]);
  if(o[id]){buzz();pop(e,q.querySelector('.xp').textContent+' XP');const b=q.querySelector('.box');b.classList.add('bump');setTimeout(()=>b.classList.remove('bump'),320);
   if(cur===today&&(id==='w'||id==='c')){d.ev=d.ev||{};if(!d.ev[id]){d.ev[id]=1;const sc=P().sch[pd(cur).getDay()];postEvent(id==='w'?'workout':'cardio',id==='w'?'finished '+P().workouts[sc.w].name:'did cardio: '+cardioSession(cur,sc.c))}}}
  todayStats();saveDay(cur);return}
 const gl=e.target.closest('.gl');if(gl){const i=+gl.dataset.wi,cw=day(cur).water||0;setWater(cw===i+1?i:i+1,e);return}
 const sc=e.target.closest('[data-sc]');if(sc){const d=day(cur),k=sc.dataset.sc,v=+sc.dataset.v;d[k]=d[k]===v?null:v;[...$(k).children].forEach(b=>b.classList.toggle('on',+b.dataset.v===d[k]));todayStats();saveDay(cur);return}
 const g=e.target.closest('[data-go]');if(g&&!g.disabled){cur=g.dataset.go;dirty.clear();if(tab!=='today')show('today');else fillToday()}});
function phUI(){const d=day(cur),b=$('phBox');if(!b)return;b.innerHTML=d.pht?`<img class="phimg" src="${/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d.pht)?d.pht:''}" alt="Your photo for ${esc(cur)}">`:'<p class="mut">Snap your gym, run, walk or healthy plate. Proof beats promises.</p>';$('phLbl').textContent=d.pht?'Replace photo':'Take or upload a photo'}
function shrink(file,max,q){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const r=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res({blob:b,url:c.toDataURL('image/jpeg',q)}):rej(new Error('Could not read photo')),'image/jpeg',q)};img.onerror=()=>rej(new Error('Could not read that image'));img.src=u})}
async function savePhoto(file){const s=cur,d=day(s);try{toast('Saving photo…');const th=await shrink(file,320,0.6);d.pht=th.url;phUI();
 if(sb&&me.uid){const full=await shrink(file,1080,0.75),path=me.uid+'/'+s+'-'+uid()+'.jpg';const{error}=await sb.storage.from('proof').upload(path,full.blob,{contentType:'image/jpeg',upsert:false});if(error)throw error;d.photo=path;
  if(crew&&$('phShare')&&$('phShare').checked)postEvent('photo',s===today?'posted today\'s proof':'posted proof for '+s,path)}
 autoSync(s);saveDay(s);pop({clientX:innerWidth/2,clientY:innerHeight/2},'+20 XP');toast('Photo saved! Quest complete');fillToday()}catch(e){saveDay(s);toast('Photo kept on this phone. Upload failed: '+(e.message||e))}}
function openSOS(){let int=null;const d=modal(`<h2>Craving SOS</h2><ol class="steps"><li><b>Name it.</b> Hungry, bored, tired or stressed?</li><li><b>Wait 10 minutes.</b> Water or chai, a walk, text someone.</li><li><b>Still want it?</b> Have a swap or spend a treat token on a normal portion.</li></ol>
 <div class="timer" id="tmr">10:00</div><button class="dbtn" id="tStart">Start the 10-minute timer</button><button class="dbtn pri" id="tBeat">I beat it! +15 XP</button><button class="dbtn" id="tToken">Spend a treat token (planned)</button><button class="dbtn" id="tSlip">I slipped. Log it, no shame</button><button class="dbtn" id="tClose">Close</button>`);
 const end=()=>{clearInterval(int);closeModal()};
 $('tClose').onclick=end;$('tStart').onclick=()=>{const t0=Date.now()+6e5;clearInterval(int);int=setInterval(()=>{const r=Math.max(0,(t0-Date.now())/1000);if($('tmr'))$('tmr').textContent=r?mmss(r):'Done';if(!r)clearInterval(int)},250)};
 $('tBeat').onclick=()=>{const x=day(cur);x.crav=(x.crav||0)+1;saveDay(cur);end();toast('Craving slain! +15 XP');if(cur===today&&!(x.ev||{}).crav){x.ev={...(x.ev||{}),crav:1};postEvent('crave','slayed a craving')}renderAll()};
 $('tToken').onclick=()=>{const x=day(cur);x.tok=(x.tok||0)+1;saveDay(cur);end();toast(tokensUsed(cur)>TG().tokens?'Extra token logged. Back on track next meal.':'Token spent. Enjoy it, no guilt.');renderAll()};
 $('tSlip').onclick=()=>{const x=day(cur);x.slip=(x.slip||0)+1;x.q.nojunk=false;saveDay(cur);end();toast('Logged. Never miss twice: next meal on plan.');renderAll()};
 d.addEventListener('close',()=>clearInterval(int),{once:true})}

/* ---------- food ---------- */
let slot=null;
const dietFoods=()=>{const dt=P().diet,ex={veg:'em',egg:'m',nonveg:'',vegan:'dem',jain:'emr'}[dt]??'m';return LU_FOODS.filter(f=>![...ex].some(c=>f[3].includes(c)))};
let portion=1,lastAdded=null;
function renderFood(){const H=HIDE(),ML=mealsOf();slot=slot||(()=>{const h=new Date().getHours();return h<11?'b':h<15?'l':h<18?'s':h<21?'d':'n'})();if(!ML.find(m=>m.id===slot))slot=ML[0]&&ML[0].id;
 const sm=ML.find(m=>m.id===slot);const f=(S.days[cur]&&S.days[cur].food)||[];const ft=foodT(cur);
 const logged=f.length?[...f].reverse().map(x=>{const mn=(ML.find(m=>m.id===x.s)||{name:'Other'}).name;return`<div class="fe ${x.id===lastAdded?'new':''}"><span class="n">${esc(x.n)}${x.x?' <span class="tag">treat</span>':''}<br><span class="mut">${esc(mn)}</span></span><span class="k">${+x.k} kcal<br>${+x.p} g</span><button class="x" data-fdel="${esc(x.id)}" aria-label="Remove ${esc(x.n)}">×</button></div>`}).join(''):'<div class="mut">Nothing logged yet. Tap a food below to add it.</div>';
 $('p-food').innerHTML=`<div class="dnav"><button class="fdp" aria-label="Previous day">‹</button><h2>${esc(dayLbl(cur))}</h2><button class="fdn" aria-label="Next day" ${cur>=today?'disabled':''}>›</button></div>
 <div class="tgrid"><div class="tcol">
 ${H?'':`<div class="card"><div class="g2"><div><div class="sec">${ic('bolt')}Calories</div><div class="big">${ft.k}</div><div class="mut">of ${TG().kcal} · ${Math.max(0,TG().kcal-ft.k)} left</div><div class="bar"><i id="fKb"></i></div></div><div><div class="sec">${ic('bowl')}Protein</div><div class="big">${Math.round(ft.p)}</div><div class="mut">of ${TG().protein} g · ${Math.max(0,Math.round(TG().protein-ft.p))} g left</div><div class="bar"><i id="fPb"></i></div></div></div>
  <div class="sec" style="margin-top:14px">${ic('list')}Today's log · ${f.length} item${f.length===1?'':'s'}</div><div id="fList">${logged}</div></div>`}
 ${sm?`<div class="card"><div class="sec">${ic('star')}Ideas for ${esc(sm.name)}${H?'':` · aim ~${sm.k} kcal, ${sm.p} g protein`}</div><ul class="ideas">${sm.opts.map(o=>`<li>${esc(o)}</li>`).join('')}</ul></div>`:''}
 </div><div class="tcol">
 ${H?`<div class="card mut">Food numbers are hidden in your plan. Use the Meals on plan checklist on Today.</div>`:`<div class="card"><div class="sec">${ic('plus')}Add food</div>
  <label class="f">Meal</label><div class="slots">${ML.map(m=>`<button class="pill ${m.id===slot?'on':''}" data-slot="${m.id}">${esc(m.name)}</button>`).join('')}</div>
  <label class="f">Portion</label><div class="slots">${[[0.5,'½'],[1,'1×'],[1.5,'1½'],[2,'2×'],[3,'3×']].map(([v,l])=>`<button class="pill ${portion===v?'on':''}" data-por="${v}">${l}</button>`).join('')}</div>
  <label class="f" for="fSearch">Tap to add</label><input id="fSearch" placeholder="Search foods" type="search"><div class="chips" id="quick"></div>
  <details class="manual"><summary><b>Add something else</b></summary>
  <label class="f" for="fN">Food</label><input id="fN" placeholder="e.g. Paneer tikka (6 pcs)" maxlength="60">
  <div class="g2"><div><label class="f" for="fKc">kcal</label><input id="fKc" type="number" inputmode="numeric"></div><div><label class="f" for="fPr">Protein (g)</label><input id="fPr" type="number" inputmode="decimal" step="0.5"></div></div>
  <label class="chk"><input type="checkbox" id="fJunk"> This is junk / a treat</label>
  <div class="row" style="margin-top:10px"><button class="btn" id="fAdd" style="flex:1">Add</button><button class="pill" id="fFav">Add + save as favourite</button></div></details></div>`}
 </div></div>`;
 if(!H){setBar($('fKb'),ft.k,TG().kcal,true);setBar($('fPb'),ft.p,TG().protein);quickList($('fSearch').value)}
 $('p-food').querySelector('.fdp').onclick=()=>{cur=addD(cur,-1);lastAdded=null;renderFood()};$('p-food').querySelector('.fdn').onclick=()=>{if(cur<today){cur=addD(cur,1);lastAdded=null;renderFood()}};
 if(!H){$('fSearch').oninput=e=>quickList(e.target.value);
  const read=()=>{const n=$('fN').value.trim(),k=num($('fKc').value),p=num($('fPr').value)??0;if(!n||k==null||k<0){toast('Enter food name and kcal');return null}return[n,k,p,$('fJunk').checked]};
  $('fAdd').onclick=()=>{const x=read();if(x)addFood(...x)};
  $('fFav').onclick=()=>{const x=read();if(!x)return;P().favs=[[x[0],x[1],x[2],x[3]?'*x':'*'],...(P().favs||[]).filter(f=>f[0]!==x[0])].slice(0,40);put('plan');addFood(...x)}}}
function quickList(q){const favs=(P().favs||[]),L=[...favs,...dietFoods()].filter(f=>!q||f[0].toLowerCase().includes(q.toLowerCase())).slice(0,q?40:30);
 $('quick').innerHTML=L.map(f=>`<button class="chip ${String(f[3]).includes('x')?'junk':''}" data-qf="${esc(f[0])}" data-k="${f[1]}" data-p="${f[2]}" data-j="${String(f[3]).includes('x')?1:0}">${String(f[3]).startsWith('*')?'★ ':''}${esc(f[0])} <small>${Math.round(f[1]*portion)} kcal · ${Math.round(f[2]*portion*10)/10} g</small></button>`).join('')||'<span class="mut">No match. Use "Add something else".</span>'}
function addFood(n,k,p,junk,ev){const d=day(cur);d.food=d.food||[];const mult=portion,id=uid();
 const name=(mult!==1?(mult===0.5?'½ ':mult+'× '):'')+String(n).slice(0,56);
 d.food.push({id,s:slot,n:name,k:Math.round(k*mult),p:Math.round(p*mult*10)/10,x:junk?1:0});lastAdded=id;
 if(ev)pop(ev,'+'+Math.round(p*mult)+' g');
 autoSync(cur);saveDay(cur);renderHeader();renderFood();toast('Added: '+name);
 if(junk&&!d.q._jask){junkAsk(name)}}
function junkAsk(name){modal(`<h2>Treat time?</h2><p>You logged <b>${esc(name)}</b>. Was this a planned treat?</p><button class="dbtn pri" id="jTok">Yes, spend a treat token ${ic('coin')}</button><button class="dbtn" id="jSlip">No, it was a slip</button><p class="mut">Tokens keep your "No unplanned junk" quest. A slip is fine too: never miss twice.</p>`);
 $('jTok').onclick=()=>{const d=day(cur);d.tok=(d.tok||0)+1;saveDay(cur);closeModal();toast(tokensUsed(cur)>TG().tokens?'Extra token used. Back on track next meal.':'Token spent. Enjoy it!');renderAll()};
 $('jSlip').onclick=()=>{const d=day(cur);d.slip=(d.slip||0)+1;d.q.nojunk=false;saveDay(cur);closeModal();toast('Logged honestly. Next meal on plan!');renderAll()}}
document.addEventListener('click',e=>{const pr=e.target.closest('[data-por]');if(pr){portion=+pr.dataset.por;renderFood()}});
document.addEventListener('click',e=>{const s=e.target.closest('[data-slot]');if(s){slot=s.dataset.slot;renderFood();return}
 const q=e.target.closest('[data-qf]');if(q){addFood(q.dataset.qf,+q.dataset.k,+q.dataset.p,q.dataset.j==='1',e);return}
 const del=e.target.closest('[data-fdel]');if(del){const d=day(cur);d.food=(d.food||[]).filter(x=>x.id!==del.dataset.fdel);saveDay(cur);renderHeader();renderFood();toast('Removed')}});

/* ---------- train ---------- */
let wTab=null,editEx=null;
function defTab(){const sc=P().sch[pd(today).getDay()]||{};return sc.w||(sc.c!=null?'CARDIO':Object.keys(P().workouts).find(k=>k!=='CARDIO')||'ACT')}
function suggest(it){const top=+String(it.reps).split('-').pop(),h=((S.lifts[it.ex]||{}).h||[]).filter(x=>x.d<today);const sets=nSets(it);
 if(!h.length)return{w:it.w,why:'Starting weight'};const l=h[h.length-1],hit=l.r.length>=sets&&l.r.every(r=>r>=top),st=exInfo(it).step||2.5;
 if(l.w==null)return{w:null,reps:top,why:hit?'You hit the top. Add 1-2 more':'Repeat and beat last time'};
 return hit?{w:+(l.w+st).toFixed(1),why:'You hit the top of the range. Go up!'}:{w:l.w,why:'Same weight, beat last reps'}}
const nSets=it=>(+((P().answers||{}).exp||1)<=1.5&&weekOf(today)<=2)?Math.min(2,it.sets):it.sets;
function renderTrain(){const W=P().workouts;wTab=wTab&&(W[wTab]||wTab==='ACT')?wTab:defTab();
 const keys=Object.keys(W).filter(k=>k!=='CARDIO');
 $('p-train').innerHTML=`<div class="tabs">${keys.map(k=>`<button class="pill ${k===wTab?'on':''}" data-wt="${k}">${esc(W[k].name)}</button>`).join('')}${W.CARDIO?`<button class="pill ${wTab==='CARDIO'?'on':''}" data-wt="CARDIO">${ic('run')} Cardio</button>`:''}<button class="pill ${wTab==='ACT'?'on':''}" data-wt="ACT">Other activity</button><button class="pill" id="addW">${ic('plus')} New workout</button></div><div id="wBody"></div>`;
 $('addW').onclick=()=>{const k='W'+uid().slice(0,4);W[k]={name:'My workout',items:[]};put('plan');wTab=k;renderTrain();openPicker(k,null)};
 const B=$('wBody');
 if(wTab==='CARDIO'){const wk=Math.max(1,weekOf(today)),C=cardioOf(),b=C.blocks.find(x=>wk<=x[0])||C.blocks[C.blocks.length-1],cd=WEEK.filter(d=>(P().sch[d]||{}).c!=null);const r=day(today).run||{};
  B.innerHTML=`<div class="card"><div class="sec">${ic('run')}${esc(C.name)} · week ${wk}</div>${cd.map((d,i)=>`<div class="runplan"><b>${DN[d]}:</b> ${esc(b[1+Math.min(i,b.length-2)])}</div>`).join('')||'<p class="mut">No cardio days set. Add them in Me → Plan → Weekly schedule.</p>'}<p class="mut">Warm up with a 5-minute brisk walk and cool down with another. Poor air quality (AQI 200+) or pain? Do it indoors or low-impact.</p></div>
  <button class="act run big3" id="gpsRun">${ic('run')} Start GPS run tracker</button>
  <div class="card"><div class="sec">${ic('plus')}Or log it by hand</div><div class="g2"><div><label class="f" for="rKm">Distance (km)</label><input id="rKm" type="number" inputmode="decimal" step="0.1" value="${r.km||''}"></div><div><label class="f" for="rT">Time (mm:ss)</label><input id="rT" inputmode="numeric" placeholder="28:30" value="${r.sec?mmss(r.sec):''}"></div></div><button class="btn w" id="rSave">Save</button><div class="runs">${allDates().filter(s=>S.days[s].run&&S.days[s].run.km).slice(-10).reverse().map(s=>{const x=S.days[s].run;return`<button class="runrow" data-run="${s}">${ic(x.gps?'run':'note')}<span><b>${x.km} km · ${mmss(x.sec)}</b><br><span class="mut">${esc(s)} · ${mmss(x.sec/x.km)}/km${x.gps?' · map + GPX':''}</span></span></button>`}).join('')||'<p class="mut">No runs yet.</p>'}</div></div>`;
  $('gpsRun').onclick=openRunTracker;
  $('rSave').onclick=()=>{const km=num($('rKm').value),p=$('rT').value.trim().split(':').map(Number),sec=p.length===2?p[0]*60+p[1]:p[0]*60;if(!(km>0)||!(sec>0)){toast('Enter km and mm:ss');return}const d=day(today);const first=!d.run;d.run={km,sec};if(autoSync(today).includes('Cardio'))postEvent('cardio','logged a '+km+' km run');saveDay(today);toast('Logged! '+mmss(sec/km)+'/km');if(first&&km>=4.95)postEvent('run','ran 5K in '+mmss(sec*5/km));renderAll()};return}
 if(wTab==='ACT'){const a=day(today).act||[];B.innerHTML=`<button class="act run big3" id="gpsRun2">${ic('run')} Track a run with GPS</button><div class="card"><div class="sec">${ic('bolt')}Other activity today</div><p class="mut">Badminton, cricket, cycling, yoga, a long walk. +10 XP.</p><div class="g2"><div><label class="f" for="aN">Activity</label><input id="aN" maxlength="40"></div><div><label class="f" for="aM">Minutes</label><input id="aM" type="number" inputmode="numeric"></div></div><button class="btn w" id="aAdd">Add</button>${a.map(x=>`<div class="fe"><span class="n">${esc(x.n)}</span><span class="k">${+x.min} min</span><button class="x" data-adel="${esc(x.id)}" aria-label="Remove">×</button></div>`).join('')}</div>`;
  $('gpsRun2').onclick=openRunTracker;
  $('aAdd').onclick=()=>{const n=$('aN').value.trim(),m=num($('aM').value);if(!n||!(m>0)){toast('Enter activity and minutes');return}const d=day(today);d.act=d.act||[];d.act.push({id:uid(),n:n.slice(0,40),min:Math.round(m)});autoSync(today);saveDay(today);toast('Activity logged');renderAll()};return}
 const w=W[wTab];
 B.innerHTML=`<div class="card"><div class="row sb"><input class="title" id="wName" value="${esc(w.name)}" aria-label="Workout name" maxlength="40"><button class="x" id="wDel" aria-label="Delete workout">${ic('trash')}</button></div>
  <div class="mut"><b>Warm-up (8 min):</b> 2 min marching or skipping, 10 squats, 10 hip hinges, 10 arm circles each way, then 2 light sets of your first exercise.</div><div class="mut"><b>Rule:</b> stop each set with 2 reps left in the tank. Rest 2 min on big lifts, 60-90 s on the rest.${nSets({sets:3})<3?' <b>First 2 weeks: 2 sets.</b>':''}</div></div>
 ${w.items.map((it,i)=>{const e=exInfo(it),s=suggest(it),h=(S.lifts[it.ex]||{}).h||[],n=nSets(it),tmd=e.type==='t',bw=s.w==null&&it.w==null;
  const wtxt=bw?(s.reps?'Target: '+s.reps+(tmd?' s':' reps'):'Bodyweight'):(s.w===0?'Bodyweight':s.w+' kg');
  return`<div class="card ex" data-i="${i}"><h3>${esc(e.name)}</h3><div class="row nw ctl"><button class="x" data-up="${i}" aria-label="Move up" ${i?'':'disabled'}>↑</button><button class="x" data-edit="${i}" aria-label="Edit">${ic('note')}</button><button class="x" data-swap="${i}" aria-label="Swap exercise">⇄</button><button class="x" data-rm="${i}" aria-label="Remove">×</button></div>
  <div class="tgt"><span><b>${n}</b> sets</span><span><b>${esc(it.reps)}</b> ${tmd?'sec':'reps'}</span>${e.pat!=='custom'?`<span class="mut">${esc(LU_PATTERN_NAMES[e.pat]||'')}</span>`:''}</div><div class="mut">${esc(e.cue)}</div>
  ${editEx===i?`<div class="g3"><div><label class="f">Sets</label><input data-ef="sets" type="number" inputmode="numeric" value="${it.sets}"></div><div><label class="f">Reps/sec</label><input data-ef="reps" value="${esc(it.reps)}"></div><div><label class="f">Start kg</label><input data-ef="w" type="number" inputmode="decimal" step="0.5" value="${it.w??''}"></div></div><button class="btn w" data-esave="${i}">Save changes</button>`:''}
  <div class="sugg">Today: ${esc(wtxt)} · ${esc(s.why)}</div>
  <div class="sets">${bw?'':`<span>Weight (kg)</span><input data-f="w" type="number" inputmode="decimal" step="0.5" value="${s.w??''}">`}${Array.from({length:n},(_,j)=>`<span>Set ${j+1}</span><input data-f="r" type="number" inputmode="numeric" placeholder="${tmd?'sec':'reps'}">`).join('')}</div>
  <button class="btn w" data-save="${i}">Save sets</button><div class="hist">${h.slice(-3).reverse().map(l=>esc(l.d)+': '+(l.w!=null?l.w+' kg × ':'')+l.r.join(', ')).join('<br>')||'No history yet. Start light and own the form.'}</div></div>`}).join('')}
 <div class="row"><button class="btn" id="exAdd" style="flex:1">${ic('plus')} Add from catalogue</button><button class="pill" id="exCustom">Custom exercise</button></div>`;
 $('wName').onchange=e=>{w.name=e.target.value.trim().slice(0,40)||w.name;put('plan');renderTrain()};
 $('wDel').onclick=()=>{if(Object.keys(W).filter(k=>k!=='CARDIO').length<=1){toast('Keep at least one workout');return}modal(`<h2>Delete ${esc(w.name)}?</h2><p class="mut">Your logged sets stay in history.</p><button class="dbtn pri" id="cY">Delete</button><button class="dbtn" id="cN">Cancel</button>`);$('cN').onclick=closeModal;$('cY').onclick=()=>{delete W[wTab];for(const d in P().sch)if(P().sch[d].w===wTab)delete P().sch[d].w;put('plan');closeModal();wTab=null;renderTrain()}};
 $('exAdd').onclick=()=>openPicker(wTab,null);
 $('exCustom').onclick=()=>{modal(`<h2>Custom exercise</h2><label class="f" for="cxN">Name</label><input id="cxN" maxlength="50"><div class="g2"><div><label class="f" for="cxS">Sets</label><input id="cxS" type="number" value="3"></div><div><label class="f" for="cxR">Reps (e.g. 8-12)</label><input id="cxR" value="8-12"></div><div><label class="f" for="cxW">Start kg (blank = bodyweight)</label><input id="cxW" type="number" step="0.5"></div><div><label class="f" for="cxT">Type</label><select id="cxT"><option value="r">Reps</option><option value="t">Seconds</option></select></div></div><button class="dbtn pri" id="cxOk">Add</button><button class="dbtn" id="cxNo">Cancel</button>`);
  $('cxNo').onclick=closeModal;$('cxOk').onclick=()=>{const n=$('cxN').value.trim(),r=$('cxR').value.trim();if(!n||!/^\d+(-\d+)?$/.test(r)){toast('Name and reps like 8-12');return}w.items.push({ex:'cx'+uid(),cx:1,name:n.slice(0,50),sets:Math.max(1,Math.min(10,num($('cxS').value)||3)),reps:r.includes('-')?r:r+'-'+r,w:num($('cxW').value),type:$('cxT').value});put('plan');closeModal();renderTrain()}}}
document.addEventListener('click',e=>{if(!e.target.closest('#p-train'))return;const W=P().workouts;
 const t=e.target.closest('[data-wt]');if(t){wTab=t.dataset.wt;editEx=null;renderTrain();return}
 const ad=e.target.closest('[data-adel]');if(ad){const d=day(today);d.act=(d.act||[]).filter(x=>x.id!==ad.dataset.adel);saveDay(today);renderAll();return}
 const w=W[wTab];if(!w)return;
 const up=e.target.closest('[data-up]');if(up){const i=+up.dataset.up;[w.items[i-1],w.items[i]]=[w.items[i],w.items[i-1]];put('plan');renderTrain();return}
 const ed=e.target.closest('[data-edit]');if(ed){editEx=editEx===+ed.dataset.edit?null:+ed.dataset.edit;renderTrain();return}
 const es=e.target.closest('[data-esave]');if(es){const i=+es.dataset.esave,c=es.closest('.ex'),it=w.items[i],r=c.querySelector('[data-ef=reps]').value.trim();if(!/^\d+(-\d+)?$/.test(r)){toast('Reps like 8-12');return}it.sets=Math.max(1,Math.min(10,num(c.querySelector('[data-ef=sets]').value)||it.sets));it.reps=r.includes('-')?r:r+'-'+r;const wv=c.querySelector('[data-ef=w]').value;it.w=wv===''?null:num(wv);put('plan');editEx=null;toast('Saved');renderTrain();return}
 const sw=e.target.closest('[data-swap]');if(sw){openPicker(wTab,+sw.dataset.swap);return}
 const rm=e.target.closest('[data-rm]');if(rm){w.items.splice(+rm.dataset.rm,1);put('plan');renderTrain();return}
 const sv=e.target.closest('[data-save]');if(sv){const c=sv.closest('.ex'),it=w.items[+sv.dataset.save],wi=c.querySelector('[data-f=w]'),wt=wi?num(wi.value):null,r=[...c.querySelectorAll('[data-f=r]')].map(i=>parseInt(i.value)).filter(n=>n>0);
  if(!r.length){toast('Enter your reps');return}const L=S.lifts[it.ex]||(S.lifts[it.ex]={h:[]});L.h=L.h.filter(x=>x.d!==today);L.h.push({d:today,w:wi?(wt??0):null,r});if(L.h.length>150)L.h=L.h.slice(-150);put('l:'+it.ex);{const dn=autoSync(today);saveDay(today);if(dn.includes('Workout')){const dd=day(today);dd.ev=dd.ev||{};if(!dd.ev.w){dd.ev.w=1;postEvent('workout','finished '+w.name)}}}
  const top=+String(it.reps).split('-').pop();const best=Math.max(0,...L.h.slice(0,-1).map(x=>x.w||0));if(wt&&wt>best&&L.h.length>1)postEvent('pr','hit a new best on '+exInfo(it).name+': '+wt+' kg');
  toast(r.every(x=>x>=top)?'All sets at the top. Weight goes up next time!':'Saved. Beat it next session.');renderTrain()}});
function openPicker(wk,swapI){const ctx=LU_ctx(P().answers||{}),orig=swapI!=null?exInfo(P().workouts[wk].items[swapI]):null;let pat=orig&&orig.pat!=='custom'?orig.pat:'all',mine=true,q='';
 modal(`<h2>${swapI!=null?'Swap exercise':'Add exercise'}</h2><input id="pkQ" type="search" placeholder="Search"><div class="chips" id="pkP"></div><label class="chk"><input type="checkbox" id="pkM" checked> Only what my equipment allows</label><div id="pkL" class="pkl"></div><button class="dbtn" id="pkX">Close</button>`,()=>{});
 const draw=()=>{$('pkP').innerHTML=['all',...Object.keys(LU_PATTERN_NAMES)].map(p=>`<button class="chip ${p===pat?'on':''}" data-pp="${p}">${p==='all'?'All':esc(LU_PATTERN_NAMES[p])}</button>`).join('');
  const L=LU_EX.filter(e=>(pat==='all'||e[3]===pat)&&(!mine||[...e[2]].every(c=>ctx.eq.includes(c)))&&(!q||e[1].toLowerCase().includes(q)));
  $('pkL').innerHTML=L.map(e=>`<button class="pki" data-pk="${e[0]}"><b>${esc(e[1])}</b><span class="mut">${esc(LU_PATTERN_NAMES[e[3]])} · ${esc([...e[2]].map(c=>EQN[c]).join(' + '))} · ${'●'.repeat(e[4])}${e[10]&&[...e[10]].some(f=>ctx.avoid.has(f))?' · may not suit you':''}</span></button>`).join('')||'<p class="mut">Nothing matches. Untick the equipment filter or add a custom exercise.</p>';
  $('pkP').querySelectorAll('[data-pp]').forEach(b=>b.onclick=()=>{pat=b.dataset.pp;draw()});
  $('pkL').querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{const e=EXI[b.dataset.pk],acc=['biceps','triceps','delt','calf'].includes(e[3]);const it={ex:e[0],sets:3,reps:e[5]==='t'?(e[3]==='carry'?'30-45':'20-40'):acc||e[3]==='core'?'10-15':'8-12',w:LU_startW(e,ctx)};
   const items=P().workouts[wk].items;if(swapI!=null){it.sets=items[swapI].sets;items[swapI]=it}else items.push(it);put('plan');closeModal();toast(swapI!=null?'Swapped':'Added');renderTrain()})};
 $('pkQ').oninput=e=>{q=e.target.value.toLowerCase();draw()};$('pkM').onchange=e=>{mine=e.target.checked;draw()};$('pkX').onclick=closeModal;draw()}

/* ---------- crew ---------- */
async function loadCrew(){if(!sb||!crew)return;const ms=monday(today);
 const[sc,ev]=await Promise.all([sb.from('scores').select('*').eq('crew_id',crew.id),sb.from('events').select('*').eq('crew_id',crew.id).order('created_at',{ascending:false}).limit(40)]);
 crewData.scores=sc.data||[];crewData.events=ev.data||[];
 const paths=crewData.events.filter(e=>e.photo).map(e=>e.photo);crewData.urls={};if(paths.length){try{const{data}=await sb.storage.from('proof').createSignedUrls(paths,3600);(data||[]).forEach(x=>{if(x.signedUrl&&/^https:\/\//.test(x.signedUrl))crewData.urls[x.path]=x.signedUrl})}catch(e){}}
 if(crewData.events.length){const{data}=await sb.from('cheers').select('event_id,user_id').in('event_id',crewData.events.map(e=>e.id));crewData.cheers=data||[]}else crewData.cheers=[];
 renderHeader();if(tab==='crew')renderCrew()}
function subscribeCrew(){if(!sb||!crew)return;if(rt)sb.removeChannel(rt);let t;const again=()=>{clearTimeout(t);t=setTimeout(loadCrew,500)};
 rt=sb.channel('crew-'+crew.id).on('postgres_changes',{event:'*',schema:'public',table:'scores',filter:'crew_id=eq.'+crew.id},again).on('postgres_changes',{event:'INSERT',schema:'public',table:'events',filter:'crew_id=eq.'+crew.id},again).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:'crew_id=eq.'+crew.id},pl=>gotMsg(pl.new)).subscribe();loadMsgs()}
setInterval(()=>{if(crew&&tab==='crew'&&document.visibilityState==='visible')loadCrew()},60000);
let scoreT;function queueScore(){if(!sb||!me.uid||!P())return;clearTimeout(scoreT);scoreT=setTimeout(pushScore,2500)}
async function pushScore(){const ms=monday(today),x=totalXp();let won=0,wo=0;for(let i=0;i<7;i++){const s=addD(ms,i),d=S.days[s];if(dayXp(s)>=100)won++;if(d&&d.q&&(d.q.w||d.q.c))wo++}
 const row={user_id:me.uid,crew_id:profile&&profile.crew_id||null,name:profile?profile.name:'Player',color:profile?profile.color:'#ff6a1a',level:level(x),total_xp:x,week_start:ms,week_xp:weekXp(today),streak:streak(),days_won:won,workouts_week:wo,updated_at:new Date().toISOString()};
 await sb.from('scores').upsert(row)}
async function postEvent(kind,text,photo){if(!sb||!crew||!me.uid)return;await sb.from('events').insert({crew_id:crew.id,user_id:me.uid,name:profile?profile.name:'',kind,text:text.slice(0,140),...(photo?{photo}:{})});loadCrew()}
async function createCrew(name){const{data,error}=await sb.rpc('create_crew',{p_name:name});if(error){toast(error.message);return}crew=Array.isArray(data)?data[0]:data;profile.crew_id=crew.id;await pushScore();subscribeCrew();await loadCrew();confetti();postEvent('join','started the crew');renderCrew()}
async function joinCrew(code){const{data,error}=await sb.rpc('join_crew',{p_code:code});if(error){toast(error.message.includes('Invalid')?'That code didn\'t work. Check it with your friend.':error.message);return}crew=Array.isArray(data)?data[0]:data;profile.crew_id=crew.id;await pushScore();subscribeCrew();await loadCrew();confetti();postEvent('join','joined the crew');history.replaceState(null,'',location.pathname);renderCrew()}
function avatar(n,c){return`<span class="av" style="background:${/^#[0-9a-f]{6}$/i.test(c||'')?c:'#ff6a1a'}">${esc((n||'?').trim().slice(0,1).toUpperCase())}</span>`}
const ago=t=>{const s=(Date.now()-Date.parse(t))/1000;return s<60?'just now':s<3600?Math.floor(s/60)+'m ago':s<86400?Math.floor(s/3600)+'h ago':Math.floor(s/86400)+'d ago'};
const EVI={photo:'camera',perfect:'crown',workout:'dumbbell',cardio:'run',won:'flame',level:'crown',crave:'shield',pr:'trophy',run:'run',join:'user',badge:'star'};
let crewTab='board',chatWith=null,msgs=[];
const threadOf=m=>m.recipient?(m.sender===me.uid?m.recipient:m.sender):'crew';
const unreadIn=th=>msgs.filter(m=>threadOf(m)===th&&m.sender!==me.uid&&m.created_at>((S.chatRead||{})[th]||'')).length;
function chatBadge(){const tb=document.querySelector('[data-ct=chat]');if(tb){const u=crew?msgs.filter(m=>m.sender!==me.uid&&m.created_at>((S.chatRead||{})[threadOf(m)]||'')).length:0;tb.innerHTML=ic('chat')+' Chat'+(u?` <span class="badge in">${u}</span>`:'')}const n=crew?msgs.filter(m=>m.sender!==me.uid&&m.created_at>((S.chatRead||{})[threadOf(m)]||'')).length:0;const b=document.querySelector('nav [data-p=crew]');if(!b)return;let s=b.querySelector('.badge');if(n){if(!s){s=document.createElement('span');s.className='badge';b.appendChild(s)}s.textContent=n>99?'99+':n}else if(s)s.remove()}
async function loadMsgs(){if(!sb||!crew)return;const{data}=await sb.from('messages').select('*').eq('crew_id',crew.id).order('created_at',{ascending:false}).limit(300);msgs=(data||[]).sort((a,b)=>a.created_at<b.created_at?-1:1);chatBadge();if(tab==='crew'&&crewTab==='chat')renderChat()}
function gotMsg(m){if(!m||msgs.some(x=>x.id===m.id))return;msgs.push(m);msgs.sort((a,b)=>a.created_at<b.created_at?-1:1);if(tab==='crew'&&crewTab==='chat'&&chatWith===threadOf(m)){markRead(chatWith);renderChat()}else{chatBadge();if(m.sender!==me.uid){buzz(20);toast((m.name||'Crew')+': '+m.body.slice(0,60))}if(tab==='crew'&&crewTab==='chat')renderChat()}}
function markRead(th){S.chatRead=S.chatRead||{};const last=msgs.filter(m=>threadOf(m)===th).pop();S.chatRead[th]=last?last.created_at:new Date().toISOString();saveLocal();chatBadge()}
setInterval(()=>{if(crew&&tab==='crew'&&crewTab==='chat'&&document.visibilityState==='visible')loadMsgs()},20000);
function memberOf(id){return crewData.scores.find(r=>r.user_id===id)||{name:'Crew mate',color:'#ff6a1a'}}
function renderChat(){const el=$('crewBody');if(!el)return;
 if(!chatWith){const mates=crewData.scores.filter(r=>r.user_id!==me.uid);const row=(th,name,av,sub)=>{const last=msgs.filter(m=>threadOf(m)===th).pop(),u=unreadIn(th);return`<button class="thread" data-th="${esc(th)}">${av}<span class="n"><b>${esc(name)}</b><br><span class="mut">${last?esc((last.sender===me.uid?'You: ':(th==='crew'?(last.name||'')+': ':''))+last.body.slice(0,50)):esc(sub)}</span></span>${u?`<span class="badge in">${u}</span>`:''}</button>`};
  el.innerHTML=`<div class="card">${row('crew',crew.name+' (everyone)',`<span class="av crewav">${ic('users')}</span>`,'Crew group chat')}${mates.map(r=>row(r.user_id,r.name,avatar(r.name,r.color),'Say hi to '+r.name)).join('')||'<p class="mut">Invite friends to message them one-on-one.</p>'}</div>`;
  el.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{chatWith=b.dataset.th;markRead(chatWith);renderChat()});return}
 const th=chatWith,M=msgs.filter(m=>threadOf(m)===th),title=th==='crew'?crew.name:memberOf(th).name;let lastDay='';
 el.innerHTML=`<div class="card chatc"><div class="chath"><button class="x" id="chBack" aria-label="Back to chats">‹</button>${th==='crew'?`<span class="av crewav">${ic('users')}</span>`:avatar(title,memberOf(th).color)}<b>${esc(title)}</b>${th!=='crew'?'<span class="mut" style="margin-left:auto">private</span>':''}</div>
  <div class="msgs" id="msgs">${M.map(m=>{const mine=m.sender===me.uid,d=new Date(m.created_at),dk=d.toDateString(),sep=dk!==lastDay?`<div class="dsep">${esc(d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'}))}</div>`:'';lastDay=dk;return sep+`<div class="msg ${mine?'me':''}">${!mine&&th==='crew'?`<span class="cmw" style="color:${/^#[0-9a-f]{6}$/i.test(memberOf(m.sender).color||'')?memberOf(m.sender).color:'var(--orT)'}">${esc(m.name||'')}</span>`:''}<span class="cmb">${esc(m.body)}</span><span class="cmt">${d.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</span></div>`}).join('')||'<p class="mut center">No messages yet. Start the hype!</p>'}</div>
  <form class="chatf" id="chatF"><input id="chIn" maxlength="500" placeholder="Message${th==='crew'?' the crew':' '+esc(title)}" autocomplete="off" enterkeyhint="send"><button class="btn" aria-label="Send">${ic('send')}</button></form>
  <div class="quick">${['Let\'s go! 💪','Gym in 30?','Done for today ✅','Who\'s running?','Proud of you'].map(q=>`<button class="chip" data-qm="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`;
 const box=$('msgs');box.scrollTop=box.scrollHeight;
 $('chBack').onclick=()=>{chatWith=null;renderChat()};
 const send=async txt=>{txt=txt.trim().slice(0,500);if(!txt)return;$('chIn').value='';const row={crew_id:crew.id,sender:me.uid,recipient:th==='crew'?null:th,name:profile?profile.name:'',body:txt};
  const tmp={...row,id:'tmp'+uid(),created_at:new Date().toISOString()};msgs.push(tmp);markRead(th);renderChat();$('chIn').focus();buzz(8);
  const{data,error}=await sb.from('messages').insert(row).select().single();msgs=msgs.filter(m=>m.id!==tmp.id);if(error){toast('Not sent: '+error.message)}else gotMsg(data);markRead(th);renderChat()};
 $('chatF').onsubmit=e=>{e.preventDefault();send($('chIn').value)};
 el.querySelectorAll('[data-qm]').forEach(b=>b.onclick=()=>send(b.dataset.qm))}
function crewTabs(){const u=crew?msgs.filter(m=>m.sender!==me.uid&&m.created_at>((S.chatRead||{})[threadOf(m)]||'')).length:0;return`<div class="tabs ctabs"><button class="pill ${crewTab==='board'?'on':''}" data-ct="board">${ic('trophy')} Leaderboard</button><button class="pill ${crewTab==='chat'?'on':''}" data-ct="chat">${ic('chat')} Chat${u?` <span class="badge in">${u}</span>`:''}</button></div>`}
function bindCrewTabs(){document.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{crewTab=b.dataset.ct;if(crewTab==='chat'){loadMsgs()}renderCrew()})}
function renderCrew(){const el=$('p-crew');
 if(!sb||!me.uid){el.innerHTML=`<div class="card"><div class="sec">${ic('user')}Crew</div><p class="mut">${sb?'Sign in to join a crew. Your local data will sync.':'Crew mode needs the online database. Whoever set up this app adds it in config.js (see README).'}</p>${sb?'<button class="btn w" id="goAuth">Sign in or create account</button>':''}</div>`;if($('goAuth'))$('goAuth').onclick=()=>{S.offline=false;saveLocal();renderAuth()};return}
 if(!crew){const j=new URLSearchParams(location.search).get('join')||'';el.innerHTML=`<div class="card"><div class="sec">${ic('user')}Join your crew</div><p class="mut">Got an invite code from a friend?</p><input id="jc" placeholder="6-letter code" maxlength="6" value="${esc(j)}" autocapitalize="characters"><button class="btn w" id="jcB">Join crew</button></div>
  <div class="card"><div class="sec">${ic('crown')}Or start a crew</div><input id="cc" placeholder="Crew name, e.g. Agra Express" maxlength="40"><button class="btn w" id="ccB">Create crew</button><p class="mut">You'll get a code to share with up to 19 friends.</p></div>`;
  $('jcB').onclick=()=>{const c=$('jc').value.trim();if(c.length<6){toast('Enter the 6-letter code');return}joinCrew(c)};$('ccB').onclick=()=>{const n=$('cc').value.trim();if(!n){toast('Name your crew');return}createCrew(n)};return}
 const ms=monday(today);crewData.scores=crewData.scores.map(r=>r.user_id===me.uid?{...r,week_start:ms,week_xp:weekXp(today),streak:streak(),level:level(totalXp()),name:profile?profile.name:r.name,color:profile?profile.color:r.color}:r);const sc=[...crewData.scores].sort((a,b)=>(b.week_start===ms?b.week_xp:0)-(a.week_start===ms?a.week_xp:0)),link=location.origin+location.pathname+'?join='+crew.code;
 const myCheers=new Set(crewData.cheers.filter(c=>c.user_id===me.uid).map(c=>c.event_id)),cnt={};crewData.cheers.forEach(c=>cnt[c.event_id]=(cnt[c.event_id]||0)+1);
 if(crewTab==='chat'){el.innerHTML=crewTabs()+'<div id="crewBody"></div>';bindCrewTabs();renderChat();return}
 el.innerHTML=crewTabs()+`<div class="card crewh"><div><h2>${esc(crew.name)}</h2><div class="mut">${sc.length} member${sc.length===1?'':'s'} · invite code <b class="code">${esc(crew.code)}</b></div></div><button class="btn" id="inv">${ic('share')} Invite</button></div>
 <div class="card"><div class="sec">${ic('trophy')}This week</div>${sc.map((r,i)=>`<div class="lb ${r.user_id===me.uid?'me':''}"><span class="rk">${i+1}</span>${avatar(r.name,r.color)}<span class="n">${esc(r.name)}${r.user_id===me.uid?' (you)':''}<br><span class="mut">Lv ${+r.level} · ${ic('flame')} ${+r.streak} · ${+r.days_won} days won · ${+r.workouts_week} sessions</span></span><b>${r.week_start===ms?fmtN(r.week_xp):0}</b></div>`).join('')}<p class="mut">Weekly XP resets every Monday. Weight and health data are never shared.</p></div>
 <div class="card"><div class="sec">${ic('bolt')}Crew feed</div>${crewData.events.map(ev=>`<div class="feed"><span class="fi">${ic(EVI[ev.kind]||'star')}</span><span class="n"><b>${esc(ev.name)}</b> ${esc(ev.text)}${ev.photo&&crewData.urls&&crewData.urls[ev.photo]?`<img class="fphoto" loading="lazy" src="${esc(crewData.urls[ev.photo])}" alt="Photo from ${esc(ev.name)}">`:''}<br><span class="mut">${ago(ev.created_at)}</span></span>${ev.user_id!==me.uid?`<button class="hf ${myCheers.has(ev.id)?'on':''}" data-hf="${ev.id}" aria-label="High five">✋ ${cnt[ev.id]||''}</button>`:`<span class="mut">✋ ${cnt[ev.id]||0}</span>`}</div>`).join('')||'<p class="mut">Nothing yet. Finish a workout to post the first win!</p>'}</div>
 <button class="link" id="leave">Leave crew</button>`;
 bindCrewTabs();$('inv').onclick=async()=>{const txt=`Join my Level Up crew "${crew.name}"! Open ${link} and use code ${crew.code}`;try{if(navigator.share){await navigator.share({title:'Level Up crew',text:txt,url:link});return}}catch(e){return}try{await navigator.clipboard.writeText(txt);toast('Invite copied. Paste it in WhatsApp.')}catch(e){modal(`<h2>Invite</h2><p>${esc(txt)}</p><button class="dbtn" onclick="this.closest('dialog').close()">Close</button>`)}};
 $('leave').onclick=()=>{modal(`<h2>Leave ${esc(crew.name)}?</h2><p class="mut">You can rejoin with the code.</p><button class="dbtn pri" id="lY">Leave</button><button class="dbtn" id="lN">Cancel</button>`);$('lN').onclick=closeModal;$('lY').onclick=async()=>{await sb.rpc('leave_crew');crew=null;profile.crew_id=null;crewData={scores:[],events:[],cheers:[]};if(rt)sb.removeChannel(rt);closeModal();renderAll()}}}
document.addEventListener('click',async e=>{const h=e.target.closest('[data-hf]');if(!h||!sb)return;const id=+h.dataset.hf;h.disabled=true;
 if(h.classList.contains('on'))await sb.from('cheers').delete().eq('event_id',id).eq('user_id',me.uid);else{await sb.from('cheers').insert({event_id:id,user_id:me.uid});pop(e,'✋')}loadCrew()});

/* ---------- me ---------- */
let meTab='progress';
function renderMe(){$('p-me').innerHTML=`<div class="tabs">${[['progress','Progress'],['plan','My plan'],['rem','Reminders'],['badges','Badges'],['acct','Account']].map(([k,n])=>`<button class="pill ${k===meTab?'on':''}" data-mt="${k}">${n}</button>`).join('')}</div><div id="meBody"></div>`;
 ({progress:mProgress,plan:mPlan,rem:mRem,badges:mBadges,acct:mAcct})[meTab]()}
document.addEventListener('click',e=>{const t=e.target.closest('[data-mt]');if(t){meTab=t.dataset.mt;renderMe()}});
function mProgress(){const B=$('meBody'),H=HIDE(),G=TG(),av=curAvg(),A=allDates();
 const lost=av?G.startW-av:0,tot=G.startW-G.goalW,pct=Math.max(0,Math.min(100,tot>0?lost/tot*100:0));
 const last7=Array.from({length:7},(_,i)=>S.days[addD(today,-i)]).filter(Boolean),a7=k=>{const v=last7.map(d=>d[k]).filter(x=>x!=null&&x!=='');return v.length?v.reduce((a,b)=>a+ +b,0)/v.length:null};
 const fk=Array.from({length:7},(_,i)=>foodT(addD(today,-i))).filter(f=>f.n),fkA=fk.length?Math.round(fk.reduce((a,f)=>a+f.k,0)/fk.length):null,fpA=fk.length?Math.round(fk.reduce((a,f)=>a+f.p,0)/fk.length):null;
 const runs=A.map(s=>S.days[s].run).filter(r=>r&&r.km>=1),fiveK=runs.filter(r=>r.km>=4.95).map(r=>r.sec/r.km*5),best=fiveK.length?Math.min(...fiveK):null,lng=runs.length?Math.max(...runs.map(r=>r.km)):0;
 const tiles=[...(H?[]:[['scale','Now (7-day avg)',av?av.toFixed(1)+' kg':'–'],['target','To go',av?Math.max(0,av-G.goalW).toFixed(1)+' kg':tot.toFixed(1)+' kg'],['bolt','Avg kcal (7d)',fkA??'–'],['bowl','Avg protein (7d)',fpA!=null?fpA+' g':'–']]),['steps','Avg steps (7d)',a7('steps')!=null?fmtN(Math.round(a7('steps'))):'–'],['moon','Avg sleep (7d)',a7('sl')!=null?a7('sl').toFixed(1)+' h':'–'],['smile','Avg mood (7d)',a7('mood')!=null?a7('mood').toFixed(1)+' / 5':'–'],['flame','Days won',A.filter(s=>dayXp(s)>=100).length],['shield','Cravings beaten',A.reduce((a,s)=>a+(S.days[s].crav||0),0)],['dumbbell','Sessions logged',A.filter(s=>S.days[s].q&&(S.days[s].q.w||S.days[s].q.c)).length]];
 B.innerHTML=`${H?'':`<div class="card"><div class="sec">${ic('scale')}Road to ${G.goalW} kg</div><div class="prog"><i style="width:${pct}%"></i></div><div class="mut">${av?`${av.toFixed(1)} kg average · ${Math.max(0,lost).toFixed(1)} of ${tot.toFixed(1)} kg (${Math.round(pct)}%)`:'Log your morning weight on Today.'}</div><svg id="chart" role="img" aria-label="Weight trend"></svg><div class="mut">Dots: daily weight. Line: 7-day average.${P().sex==='female'?' Pink dots: period days.':''}</div></div>`}
 <div class="card"><div class="kp">${tiles.map(([i,a,b])=>`<div><span class="mut">${ic(i)} ${a}</span><b>${esc(b)}</b></div>`).join('')}</div></div>
 ${cardioOf()?`<div class="card"><div class="sec">${ic('run')}5K quest${G.fiveK?': under '+mmss(G.fiveK):''}</div><div class="prog"><i style="width:${best?Math.min(100,(G.fiveK||best)/best*100):Math.min(60,lng/5*60)}%;background:var(--bl)"></i></div><div class="mut">${best?`Best 5K: ${mmss(best)}${G.fiveK?(best<=G.fiveK?' · QUEST COMPLETE!':' · '+mmss(best-G.fiveK)+' to cut'):''}`:`Longest run: ${lng?lng+' km':'none yet'}. First goal: 5 km without stopping.`}</div></div>`:''}
 <div class="card"><div class="sec">${ic('cal')}Last 14 days</div><div class="hrow h"><span>Day</span><span>XP</span><span>${H?'Steps':'kcal'}</span><span>${H?'Sleep':'Protein'}</span><span>${H?'Mood':'Weight'}</span></div>${Array.from({length:14},(_,i)=>addD(today,-i)).map(s=>{const d=S.days[s]||{},f=foodT(s),x=dayXp(s);return`<div class="hrow" data-go="${s}" role="button" tabindex="0"><b>${esc(pd(s).toLocaleDateString('en-IN',{weekday:'short',day:'numeric'}))}</b><span class="${x>=100?'won':''}">${x}</span><span>${H?(d.steps??'–'):(f.n?f.k:'–')}</span><span>${H?(d.sl??'–'):(f.n?Math.round(f.p)+' g':'–')}</span><span>${H?(d.mood??'–'):(d.w??'–')}</span></div>`}).join('')}</div>`;
 if(!H)drawChart()}
function drawChart(){const svg=$('chart');if(!svg)return;const W=svg.clientWidth||340,Hh=220,Pd=34,G=TG(),ws=allDates().filter(s=>S.days[s].w);
 if(!ws.length){svg.innerHTML=`<text x="${W/2}" y="${Hh/2}" text-anchor="middle" fill="currentColor" opacity=".5" font-size="14">Your weight line starts here</text>`;return}
 const f=ws[0],l=addD(f,Math.max(diff(ws[ws.length-1],f),20)),span=diff(l,f),vals=ws.map(s=>S.days[s].w),lo=Math.min(G.goalW-1,...vals),hi=Math.max(G.startW+.5,...vals);
 const X=s=>Pd+diff(s,f)/span*(W-Pd-10),Y=v=>10+(hi-v)/(hi-lo)*(Hh-40);let g='';const st=(hi-lo)>14?4:2;
 for(let v=Math.ceil(lo);v<=hi;v+=st)g+=`<line x1="${Pd}" x2="${W-10}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".1"/><text x="${Pd-6}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${v}</text>`;
 g+=`<line x1="${Pd}" x2="${W-10}" y1="${Y(G.goalW)}" y2="${Y(G.goalW)}" stroke="var(--gr)" stroke-width="2" stroke-dasharray="6 5"/><text x="${W-12}" y="${Y(G.goalW)-6}" text-anchor="end" font-size="12" font-weight="800" fill="var(--gr)">Goal ${G.goalW}</text>`;
 g+=ws.map(s=>`<circle cx="${X(s)}" cy="${Y(S.days[s].w)}" r="3.5" fill="${S.days[s].per?'#e0457b':'var(--or)'}" opacity=".6"/>`).join('');
 g+=`<polyline fill="none" stroke="var(--or)" stroke-width="3.5" stroke-linejoin="round" points="${ws.map(s=>X(s)+','+Y(avg7(s))).join(' ')}"/>`;svg.innerHTML=g}
addEventListener('resize',()=>{if(tab==='me'&&meTab==='progress')drawChart()});

function mPlan(){const B=$('meBody'),p=P(),T=p.targets,W=p.workouts,wk=Object.keys(W).filter(k=>k!=='CARDIO');
 const tf=[['kcal','Calories / day'],['protein','Protein (g)'],['water','Water (glasses)'],['steps','Steps'],['sleep','Sleep (h)'],['startW','Start weight'],['goalW','Goal weight'],['fiveK','5K goal (mm:ss)'],['tokens','Treat tokens / wk'],['start','Plan start date']].filter(([k])=>!T.hide||!['kcal','protein','startW','goalW'].includes(k));
 B.innerHTML=`<div class="card"><div class="sec">${ic('target')}Targets</div><div class="g2">${tf.map(([k,l])=>`<div><label class="f" for="t_${k}">${l}</label><input id="t_${k}" ${k==='start'?'type="date"':k==='fiveK'?'inputmode="numeric"':'type="number" inputmode="decimal" step="any"'} value="${esc(k==='start'?p.start:k==='fiveK'?(T.fiveK?mmss(T.fiveK):''):T[k])}"></div>`).join('')}</div><button class="btn w" id="tSave">Save targets</button></div>
 <div class="card"><div class="sec">${ic('cal')}Weekly schedule</div>${WEEK.map(d=>{const s=p.sch[d]||{};return`<div class="schr"><b>${DN[d]}</b><select data-sw="${d}" aria-label="${DL[d]} workout"><option value="">Rest</option>${wk.map(k=>`<option value="${k}" ${s.w===k?'selected':''}>${esc(W[k].name)}</option>`).join('')}</select>${W.CARDIO?`<label class="chk"><input type="checkbox" data-sc2="${d}" ${s.c!=null?'checked':''}> Cardio</label>`:''}</div>`}).join('')}
  <label class="f" for="cProg">Cardio program</label><select id="cProg"><option value="">None (steps only)</option>${Object.entries(LU_CARDIO).map(([k,c])=>`<option value="${k}" ${W.CARDIO&&W.CARDIO.cardio===k?'selected':''}>${esc(c.name)}</option>`).join('')}</select><p class="mut">Edit exercises on the Train tab.</p></div>
 <div class="card"><div class="sec">${ic('bowl')}Meal ideas</div>${p.meals.map((m,mi)=>`<details><summary><b>${esc(m.name)}</b>${T.hide?'':` · ~${m.k} kcal, ${m.p} g`}</summary>${m.opts.map((o,oi)=>`<div class="fe"><span class="n">${esc(o)}</span><button class="x" data-mdel="${mi}-${oi}" aria-label="Remove">×</button></div>`).join('')}<div class="inp"><input data-madd="${mi}" placeholder="Add an idea" maxlength="90"><button class="btn" data-mok="${mi}">Add</button></div></details>`).join('')}</div>
 <div class="card"><div class="sec">${ic('pot')}Meal prep</div><label class="f" for="prepD">Prep day</label><select id="prepD"><option value="-1">No prep</option>${WEEK.map(d=>`<option value="${d}" ${p.prep.day===d?'selected':''}>${DL[d]}</option>`).join('')}</select>${p.prep.steps.map((s,i)=>`<div class="fe"><span class="n">${esc(s)}</span><button class="x" data-pdel="${i}" aria-label="Remove">×</button></div>`).join('')}<div class="inp"><input id="pAdd" placeholder="Add a prep step" maxlength="140"><button class="btn" id="pOk">Add</button></div></div>
 <div class="card"><div class="sec">${ic('star')}Quests</div>${p.quests.map((q,i)=>`<div class="fe"><span class="n">${esc(q.name)}<br><span class="mut">+${+q.xp} XP · ${q.days.length===7?'every day':q.days.map(d=>DN[d]).join(', ')}</span></span><button class="x" data-qdel="${i}" aria-label="Delete quest">×</button></div>`).join('')}
  <label class="f" for="nqN">New quest</label><input id="nqN" placeholder="e.g. 10 min stretching" maxlength="50"><div class="g2"><div><label class="f" for="nqX">XP</label><select id="nqX"><option>5</option><option selected>10</option><option>20</option><option>30</option><option>50</option></select></div></div><div class="days" id="nqD">${WEEK.map(d=>`<button class="on" data-nqd="${d}">${DN[d]}</button>`).join('')}</div><button class="btn w" id="nqOk">Add quest</button></div>
 ${p.notes?`<div class="card"><div class="sec">${ic('shield')}Notes from your plan</div>${[...p.notes.safety,...p.notes.health,...p.notes.tips].map(x=>`<p class="mut">${esc(x)}</p>`).join('')}</div>`:''}
 <div class="card"><div class="sec">${ic('note')}Start over or import</div><button class="btn w" id="reQ">Retake the questionnaire</button><button class="pill w2" id="coach">Load the coach plan from chat (Gurgaon–Agra)</button><button class="pill w2" id="imp">Import a backup</button><p class="mut">Your logged days, lifts and XP are kept.</p></div>`;
 $('tSave').onclick=()=>{for(const[k]of tf){const v=$('t_'+k).value.trim();if(k==='start'){if(/^\d{4}-\d{2}-\d{2}$/.test(v))p.start=v}else if(k==='fiveK'){const m=v.match(/^(\d+):(\d{2})$/);T.fiveK=m?+m[1]*60+ +m[2]:null}else{const n=num(v);if(n!=null&&n>0)T[k]=['water','tokens'].includes(k)?Math.min(24,Math.round(n)):n}}put('plan');toast('Targets saved');renderAll()};
 B.querySelectorAll('[data-sw]').forEach(s=>s.onchange=()=>{const d=s.dataset.sw;p.sch[d]=p.sch[d]||{};if(s.value)p.sch[d].w=s.value;else delete p.sch[d].w;put('plan');toast('Schedule saved')});
 B.querySelectorAll('[data-sc2]').forEach(c=>c.onchange=()=>{const d=c.dataset.sc2;p.sch[d]=p.sch[d]||{};if(c.checked)p.sch[d].c=0;else delete p.sch[d].c;let i=0;for(const x of WEEK)if(p.sch[x]&&p.sch[x].c!=null)p.sch[x].c=i++;put('plan');toast('Schedule saved')});
 $('cProg').onchange=e=>{const v=e.target.value;if(v)W.CARDIO={name:LU_CARDIO[v].name,cardio:v,items:[]};else{delete W.CARDIO;for(const d in p.sch)delete p.sch[d].c}put('plan');mPlan()};
 B.querySelectorAll('[data-mdel]').forEach(b=>b.onclick=()=>{const[mi,oi]=b.dataset.mdel.split('-').map(Number);p.meals[mi].opts.splice(oi,1);put('plan');mPlan()});
 B.querySelectorAll('[data-mok]').forEach(b=>b.onclick=()=>{const mi=+b.dataset.mok,v=B.querySelector(`[data-madd="${mi}"]`).value.trim();if(v){p.meals[mi].opts.push(v);put('plan');mPlan()}});
 $('prepD').onchange=e=>{p.prep.day=+e.target.value;put('plan')};
 B.querySelectorAll('[data-pdel]').forEach(b=>b.onclick=()=>{p.prep.steps.splice(+b.dataset.pdel,1);put('plan');mPlan()});
 $('pOk').onclick=()=>{const v=$('pAdd').value.trim();if(v){p.prep.steps.push(v);put('plan');mPlan()}};
 B.querySelectorAll('[data-qdel]').forEach(b=>b.onclick=()=>{p.quests.splice(+b.dataset.qdel,1);put('plan');mPlan()});
 $('nqD').querySelectorAll('button').forEach(b=>b.onclick=()=>b.classList.toggle('on'));
 $('nqOk').onclick=()=>{const n=$('nqN').value.trim(),days=[...$('nqD').querySelectorAll('.on')].map(b=>+b.dataset.nqd);if(!n||!days.length){toast('Name it and pick days');return}p.quests.push({id:'c_'+uid(),name:n,xp:+$('nqX').value,days,ic:'star'});put('plan');toast('Quest added');mPlan()};
 $('reQ').onclick=()=>{S.draft={...(p.answers||{})};qi=0;renderOnb()};
 $('coach').onclick=()=>{modal(`<h2>Load the coach plan?</h2><p class="mut">Replaces your current plan with the 16-week Gurgaon–Agra plan (2,200 kcal, 140 g protein, Strength A/B/C, Couch to 5K). Logged history stays.</p><button class="dbtn pri" id="cY">Load it</button><button class="dbtn" id="cN">Cancel</button>`);$('cN').onclick=closeModal;$('cY').onclick=()=>{const np=LU_coachPlan();np.answers.name=(p.answers&&p.answers.name)||(profile&&profile.name)||'';S.plan=np;put('plan');syncReminders();closeModal();toast('Coach plan loaded');renderAll()}};
 $('imp').onclick=()=>{modal(`<h2>Import a backup</h2><p class="mut">Paste the JSON from "Copy backup" (this app or the old Level Up tracker in Claude).</p><textarea id="impT" style="min-height:160px"></textarea><button class="dbtn pri" id="impOk">Import</button><button class="dbtn" id="impNo">Cancel</button>`);$('impNo').onclick=closeModal;$('impOk').onclick=()=>{try{importBackup(JSON.parse($('impT').value));closeModal();toast('Imported');renderAll()}catch(e){toast('That doesn\'t look like a backup')}}}}
function importBackup(o){const QM={gymA:'w',gymB:'w',gymC:'w',run1:'c',run2:'c',bonus:'c'},LM={lun:'dbl',corec:'revcr',spl:'spl'};
 if(o.plan&&o.v!==undefined){}
 if(o.plan){S.plan=o.plan;put('plan')}
 if(o.goals&&S.plan){const g=o.goals,T=S.plan.targets;for(const k of['kcal','protein','steps','water','sleep','fiveK','tokens','startW','goalW'])if(g[k]!=null)T[k]=g[k];if(g.start)S.plan.start=g.start;put('plan')}
 for(const[d,v]of Object.entries(o.days||{})){const x=clone(v);if(x.q){const q={};for(const[k,b]of Object.entries(x.q)){if(!b)continue;q[QM[k]||k]=true}x.q=q}const ex=S.days[d];S.days[d]=ex?{...ex,...x,q:{...ex.q,...x.q},m:{...ex.m,...x.m}}:x;put('d:'+d)}
 for(const[id,v]of Object.entries(o.lifts||{})){const k=LM[id]||id;S.lifts[k]=v;put('l:'+k)}
 const rw=o.rewards&&(o.rewards.list||o.rewards);if(Array.isArray(rw)){S.rewards=rw.map(([k,v])=>[String(k).replace(/[^0-9.]/g,''),v]);put('rewards')}}

/* ---------- reminders & notifications ---------- */
function mRem(){const B=$('meBody'),p=P(),ios=isIOS(),sa=isStandalone(),pushOK='PushManager' in window&&'serviceWorker' in navigator&&!!CFG.vapidPublicKey&&!!sb&&!!me.uid;
 const perm=('Notification' in window)?Notification.permission:'unsupported';
 B.innerHTML=`<div class="card"><div class="sec">${ic('bell')}Notifications</div>
  ${pushOK?(ios&&!sa?`<p>On iPhone, reminders only work after you <b>Add to Home Screen</b> (Safari → ${ic('share')} Share) and open Level Up from that icon. Needs iOS 16.4 or later.</p>`:`<p class="mut">Status: <b id="pushSt">${perm==='granted'&&S.pushOn?'On':'Off'}</b></p><button class="btn w" id="pushOn">${perm==='granted'&&S.pushOn?'Re-sync reminders':'Turn on notifications'}</button><button class="pill w2" id="pushTest">Send a test notification</button>`):`<p class="mut">${sb?'Push reminders need the optional push setup (see README).':'Push reminders need the online setup.'} Use your calendar instead:</p>`}
  <div class="row" style="margin-top:8px"><button class="pill" id="icsDl">${ic('cal')} Add all to my calendar (.ics)</button></div><p class="mut">The calendar file works on iPhone and Android and rings even when the app is closed.</p></div>
 <div class="card"><div class="sec">${ic('list')}My reminders</div>${p.reminders.map((r,i)=>`<div class="rem ${r.on?'':'off'}"><div class="row sb nw"><input type="time" data-rt="${i}" value="${esc(r.time)}" aria-label="Time"><label class="sw"><input type="checkbox" data-ro="${i}" ${r.on?'checked':''} aria-label="On"><span></span></label></div><input data-rn="${i}" value="${esc(r.title)}" maxlength="60" aria-label="Title" style="margin-top:8px"><div class="days">${WEEK.map(d=>`<button class="${r.days.includes(d)?'on':''}" data-rd="${i}-${d}">${DN[d][0]}</button>`).join('')}</div><div class="row"><a class="link" target="_blank" rel="noopener" href="${gcal(r)}">Google Calendar</a><button class="link" data-rdel="${i}">Delete</button></div></div>`).join('')}
  <button class="btn w" id="rAdd">${ic('plus')} Add reminder</button></div>`;
 const save=()=>{put('plan');syncReminders()};
 B.querySelectorAll('[data-rt]').forEach(x=>x.onchange=()=>{p.reminders[+x.dataset.rt].time=x.value||p.reminders[+x.dataset.rt].time;save()});
 B.querySelectorAll('[data-rn]').forEach(x=>x.onchange=()=>{p.reminders[+x.dataset.rn].title=x.value.trim().slice(0,60)||'Reminder';save()});
 B.querySelectorAll('[data-ro]').forEach(x=>x.onchange=()=>{p.reminders[+x.dataset.ro].on=x.checked;x.closest('.rem').classList.toggle('off',!x.checked);save()});
 B.querySelectorAll('[data-rd]').forEach(x=>x.onclick=()=>{const[i,d]=x.dataset.rd.split('-').map(Number),r=p.reminders[i];r.days=r.days.includes(d)?r.days.filter(y=>y!==d):[...r.days,d];x.classList.toggle('on');save()});
 B.querySelectorAll('[data-rdel]').forEach(x=>x.onclick=()=>{p.reminders.splice(+x.dataset.rdel,1);save();mRem()});
 $('rAdd').onclick=()=>{p.reminders.push({id:uid(),title:'New reminder',time:'09:00',days:[0,1,2,3,4,5,6],on:true});save();mRem()};
 $('icsDl').onclick=downloadICS;
 if($('pushOn'))$('pushOn').onclick=enablePush;
 if($('pushTest'))$('pushTest').onclick=async()=>{try{const r=await navigator.serviceWorker.ready;await r.showNotification('Level Up',{body:'Notifications work! 💪',icon:'icons/icon-192.png',badge:'icons/badge.png'});}catch(e){toast('Allow notifications first')}}}
function gcal(r){const map=['SU','MO','TU','WE','TH','FR','SA'],d=new Date();const[h,m]=r.time.split(':');const st=ds(d).replace(/-/g,'')+'T'+h+m+'00';const en=ds(d).replace(/-/g,'')+'T'+h+String(Math.min(59,+m+10)).padStart(2,'0')+'00';
 return'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(r.title)+'&dates='+st+'/'+en+'&ctz='+encodeURIComponent(TZ)+'&recur='+encodeURIComponent('RRULE:FREQ=WEEKLY;BYDAY='+r.days.map(x=>map[x]).join(','))+'&details='+encodeURIComponent('Level Up reminder')}
function downloadICS(){const map=['SU','MO','TU','WE','TH','FR','SA'],d=ds(new Date()).replace(/-/g,''),now=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const ev=P().reminders.filter(r=>r.on&&r.days.length).map(r=>['BEGIN:VEVENT','UID:'+r.id+'@levelup','DTSTAMP:'+now,'DTSTART:'+d+'T'+r.time.replace(':','')+'00','DURATION:PT5M','RRULE:FREQ=WEEKLY;BYDAY='+r.days.map(x=>map[x]).join(','),'SUMMARY:'+r.title.replace(/[,;\\]/g,' '),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+r.title.replace(/[,;\\]/g,' '),'TRIGGER:PT0M','END:VALARM','END:VEVENT'].join('\r\n'));
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Level Up//EN','CALSCALE:GREGORIAN',...ev,'END:VCALENDAR'].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='level-up-reminders.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
let remT;function syncReminders(){if(!sb||!me.uid||!P())return;clearTimeout(remT);remT=setTimeout(async()=>{await sb.from('reminders').delete().eq('user_id',me.uid);const rows=P().reminders.filter(r=>r.days.length).map(r=>({user_id:me.uid,title:r.title,time:r.time,days:r.days,tz:TZ,enabled:!!r.on}));if(rows.length)await sb.from('reminders').insert(rows)},1200)}
const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))};
async function enablePush(){try{const perm=await Notification.requestPermission();if(perm!=='granted'){toast('Notifications are blocked. Allow them in your phone settings.');return}
 const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(CFG.vapidPublicKey)});
 const j=sub.toJSON();const{error}=await sb.from('push_subs').upsert({endpoint:j.endpoint,user_id:me.uid,sub:j});if(error)throw error;S.pushOn=true;saveLocal();syncReminders();toast('Notifications on!');mRem()}catch(e){toast('Could not turn on: '+(e.message||e))}}
/* while the app is open and push is off, ring reminders in-app */
setInterval(()=>{if(!P()||S.pushOn)return;const n=new Date(),hm=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0'),g=n.getDay();
 for(const r of P().reminders){const k=today+r.id;if(r.on&&r.days.includes(g)&&r.time===hm&&!S.fired[k]){S.fired[k]=1;saveLocal();toast('⏰ '+r.title);if('Notification' in window&&Notification.permission==='granted')navigator.serviceWorker&&navigator.serviceWorker.ready.then(x=>x.showNotification('Level Up',{body:r.title,icon:'icons/icon-192.png'}))}}},20000);

/* ---------- badges & account ---------- */
function badgeList(){const A=allDates(),D=s=>S.days[s],sess=A.filter(s=>D(s).q&&D(s).q.w),cr=A.reduce((a,s)=>a+(D(s).crav||0),0),lost=HIDE()?0:lostNow(),G=TG();
 const runs=A.map(s=>D(s).run).filter(r=>r&&r.km),best=runs.filter(r=>r.km>=4.95).map(r=>r.sec/r.km*5),byW={};sess.forEach(s=>byW[monday(s)]=(byW[monday(s)]||0)+1);
 const cnt=k=>A.filter(s=>D(s).q&&D(s).q[k]).length,st=streak();
 return[['dumbbell','First rep','Log your first workout',sess.length>=1],['dumbbell','Hat-trick','3 workouts in a week',Object.values(byW).some(v=>v>=3)],['flame','On fire','7-day streak',st>=7],['flame','Unstoppable','30-day streak',st>=30],['shield','Craving slayer','Beat 10 cravings',cr>=10],['shield','Craving legend','Beat 50 cravings',cr>=50],['pot','Prep master','4 meal preps',cnt('prep')>=4],['bowl','Protein machine','14 protein days',cnt('protein')>=14],['list','Food detective','Log food on 14 days',A.filter(s=>foodT(s).n>=3).length>=14],['drop','Hydrated','Hit water 20 days',A.filter(s=>(D(s).water||0)>=G.water).length>=20],
 ...(HIDE()?[]:[['scale','First 2 kg','7-day avg down 2 kg',lost>=2],['scale','Halfway','Halfway to goal',G.startW>G.goalW&&lost>=(G.startW-G.goalW)/2],['trophy','Goal crusher','Reach goal weight',G.startW>G.goalW&&lost>=G.startW-G.goalW]]),
 ['run','5K finisher','Run 5 km in one go',runs.some(r=>r.km>=4.95)],['run','5K goal','Beat your 5K goal',!!G.fiveK&&best.some(x=>x<=G.fiveK)],['crown','Level 10','Reach level 10',level(totalXp())>=10],['user','Squad up','Join a crew',!!crew]]}
let prevBadges=null;
function checkBadges(){const got=badgeList().filter(b=>b[3]).map(b=>b[1]);if(prevBadges){for(const b of got)if(!prevBadges.includes(b)){toast('Badge unlocked: '+b);postEvent('badge','unlocked the "'+b+'" badge')}}prevBadges=got}
function mBadges(){const b=badgeList(),n=level(totalXp()),lost=HIDE()?0:lostNow();
 $('meBody').innerHTML=`<div class="card"><div class="sec">${ic('trophy')}Badges · ${b.filter(x=>x[3]).length}/${b.length}</div><div class="badges">${b.map(([i,nm,d,g])=>`<div class="bd ${g?'got':''}"><div class="m">${ic(i)}</div><b>${nm}</b><span>${d}</span></div>`).join('')}</div></div>
 <div class="card"><div class="sec">${ic('crown')}Rank ladder</div><div class="ladder">${RANKS.map(([l,r],i)=>`<div class="${n>=l&&(!RANKS[i+1]||n<RANKS[i+1][0])?'me':''}"><span>${r}</span><span>Level ${l}</span></div>`).join('')}</div></div>
 ${HIDE()?'':`<div class="card"><div class="sec">${ic('gift')}Real-life rewards</div><p class="mut">Unlock on your 7-day average weight loss.</p>${S.rewards.map(([k,v],i)=>{const ok=lost>=+k&&+k>0;return`<div class="inp"><span class="pill ${ok?'ok':''}">−${esc(k)} kg${ok?' ✓':''}</span><input data-rw="${i}" value="${esc(v)}" aria-label="Reward"><button class="x" data-rwdel="${i}" aria-label="Delete">×</button></div>`}).join('')}<div class="inp"><input id="rwK" type="number" step="0.5" placeholder="kg" style="max-width:90px"><input id="rwV" placeholder="Reward" maxlength="60"><button class="btn" id="rwAdd">Add</button></div></div>`}`;
 const B=$('meBody');B.querySelectorAll('[data-rw]').forEach(x=>x.onchange=()=>{S.rewards[+x.dataset.rw][1]=x.value.slice(0,60);put('rewards')});
 B.querySelectorAll('[data-rwdel]').forEach(x=>x.onclick=()=>{S.rewards.splice(+x.dataset.rwdel,1);put('rewards');mBadges()});
 if($('rwAdd'))$('rwAdd').onclick=()=>{const k=num($('rwK').value),v=$('rwV').value.trim();if(!(k>0)||!v){toast('Enter kg and a reward');return}S.rewards.push([String(k),v.slice(0,60)]);S.rewards.sort((a,b)=>a[0]-b[0]);put('rewards');mBadges()}}
function mAcct(){const B=$('meBody'),ios=isIOS();
 B.innerHTML=`${me.uid&&profile?`<div class="card"><div class="sec">${ic('user')}Profile</div><label class="f" for="pfN">Name your crew sees</label><input id="pfN" value="${esc(profile.name)}" maxlength="30"><label class="f">Colour</label><div class="row">${COLORS.map(c=>`<button class="dot ${profile.color===c?'on':''}" data-col="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join('')}</div><button class="btn w" id="pfS">Save profile</button><p class="mut">Signed in as ${esc(me.email||'')}</p></div>`:''}
 <div class="card"><div class="sec">${ic('phone')}Install on your phone</div>${isStandalone()?'<p>Installed. You\'re using the app.</p>':ios?`<ol><li>Open this page in <b>Safari</b>.</li><li>Tap ${ic('share')} <b>Share</b> at the bottom.</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open Level Up from the new icon.</li></ol>`:`<ol><li>Open this page in <b>Chrome</b>.</li><li>Tap <b>⋮</b> (top right).</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li></ol>${deferredPrompt?'<button class="btn w" id="instBtn2">Install now</button>':''}`}</div>
 <div class="card"><div class="sec">${ic('cloud')}Data</div><p class="mut" id="syncState">${esc(me.uid?(syncTxt||'Synced to your account'):'Saved on this phone only')}</p><button class="pill w2" id="cpy">Copy backup (JSON)</button>${me.uid?'<button class="pill w2" id="out">Sign out</button>':sb?'<button class="pill w2" id="goAuth2">Sign in to sync and join a crew</button>':''}</div>
 <p class="mut center">Level Up is coaching, not medical advice. See a doctor for health concerns.</p>`;
 if($('pfS')){let col=profile.color;B.querySelectorAll('[data-col]').forEach(b=>b.onclick=()=>{col=b.dataset.col;B.querySelectorAll('[data-col]').forEach(x=>x.classList.toggle('on',x===b))});$('pfS').onclick=async()=>{const n=$('pfN').value.trim();if(!n){toast('Enter a name');return}await saveProfile({name:n.slice(0,30),color:col});toast('Profile saved')}}
 if($('instBtn2'))$('instBtn2').onclick=async()=>{deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;mAcct()};
 $('cpy').onclick=async()=>{const t=JSON.stringify({plan:S.plan,days:S.days,lifts:S.lifts,rewards:S.rewards});try{await navigator.clipboard.writeText(t);toast('Backup copied')}catch(e){modal(`<h2>Backup</h2><textarea style="min-height:200px">${esc(t)}</textarea><button class="dbtn" onclick="this.closest('dialog').close()">Close</button>`)}};
 if($('out'))$('out').onclick=async()=>{await flush();await sb.auth.signOut();localStorage.removeItem(LS);location.reload()};
 if($('goAuth2'))$('goAuth2').onclick=()=>{S.offline=false;saveLocal();renderAuth()}}

/* ================= v5: weekly quests, loot chest, GPS runs, haptics ================= */
function buzz(ms){try{navigator.vibrate&&navigator.vibrate(ms||12)}catch(e){}}
const WQ=[['train','Train 3 times',100,3,'dumbbell',s=>{const d=S.days[s];return d&&d.q&&(d.q.w||d.q.c)?1:0}],['win','Win 5 days',100,5,'flame',s=>dayXp(s)>=100?1:0],['food','Log food on 5 days',60,5,'bowl',s=>foodT(s).n>=3?1:0],['photo','Post 3 photo proofs',60,3,'camera',s=>{const d=S.days[s];return d&&(d.photo||d.pht)?1:0}],['water','Hit water 5 days',50,5,'drop',s=>{const d=S.days[s];return d&&P()&&(d.water||0)>=TG().water?1:0}]];
function weekQuests(m){return WQ.map(([id,name,xp,goal,icn,fn])=>{let v=0;for(let i=0;i<7;i++)v+=fn(addD(m,i));return{id,name,xp,goal,ic:icn,v:Math.min(v,goal),done:v>=goal}})}
const weekBonus=m=>weekQuests(m).filter(q=>q.done).reduce((a,q)=>a+q.xp,0);
const CHEST_MSG=['A shiny protein shaker of XP','Gold coins from the gym gods','The dumbbell fairy dropped this','Rare loot: bonus XP','Your future self says thanks','Legendary chest!'];
function chestAmt(s){let h=7;for(const c of s+(me.uid||'solo'))h=(h*33+c.charCodeAt(0))>>>0;return 10+5*(h%9)}
function openChest(e){const d=day(cur);if(d.chest||dayXp(cur)<100)return;const amt=chestAmt(cur);d.chest=amt;saveDay(cur);buzz([30,40,60]);confetti();
 modal(`<div class="lvup"><div class="chestbig">${ic('gift')}</div><h2>+${amt} XP</h2><p>${esc(CHEST_MSG[amt%CHEST_MSG.length])}</p><p class="mut">Win tomorrow for another chest.</p><button class="dbtn pri" onclick="this.closest('dialog').close()">Collect</button></div>`);fillToday()}
function weeklyCard(){const m=monday(cur),W=weekQuests(m),done=W.filter(q=>q.done).length;
 return`<div class="card"><div class="sec">${ic('trophy')}Weekly quests <span class="mut" style="margin-left:auto">${done}/${W.length} · resets Monday</span></div>${W.map(q=>`<div class="wq ${q.done?'done':''}"><span class="qi">${ic(q.done?'check':q.ic)}</span><div class="wqt"><div class="row sb nw"><b>${esc(q.name)}</b><span class="xp">+${q.xp}</span></div><div class="bar"><i style="width:${q.v/q.goal*100}%" class="${q.done?'ok':''}"></i></div><span class="mut">${q.v}/${q.goal}</span></div></div>`).join('')}</div>`}
function chestCard(){const d=S.days[cur]||{},x=dayXp(cur);if(d.chest)return`<div class="card chest open"><div class="row nw">${ic('gift')}<div><b>Chest opened: +${d.chest} XP</b><div class="mut">Win tomorrow for another one.</div></div></div></div>`;
 return x>=100?`<button class="card chest ready" id="chestBtn">${ic('gift')}<div><b>Loot chest unlocked!</b><div class="mut">You won the day. Tap to open.</div></div></button>`:`<div class="card chest locked"><div class="row nw">${ic('gift')}<div><b>Loot chest</b><div class="mut">Win the day (100 XP) to unlock a bonus chest.</div></div></div></div>`}
function pushCard(){if(S.pushOn||S.pushHidden||!CFG.vapidPublicKey||!sb||!me.uid||!('Notification' in window))return'';if(isIOS()&&!isStandalone())return'';
 return`<div class="card inst"><div class="sec">${ic('bell')}Turn on reminders</div><p>Get a nudge for water, workouts, meals and bedtime, even when the app is closed.</p><button class="btn w" id="pushQuick">Allow notifications</button><button class="link" id="pushHide">Not now</button></div>`}

/* ---- GPS run tracker ---- */
let RUN=null;
function hav(a,b){const R=6371000,t=x=>x*Math.PI/180,dl=t(b[0]-a[0]),dn=t(b[1]-a[1]),h=Math.sin(dl/2)**2+Math.cos(t(a[0]))*Math.cos(t(b[0]))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
const runMs=()=>RUN?RUN.acc+(RUN.state==='running'?Date.now()-RUN.t0:0):0;
const paceTxt=(sec,m)=>m>20?mmss(sec/(m/1000)):'–:–';
function runActive(){return RUN&&(RUN.state==='running'||RUN.state==='paused')}
async function wake(){try{if('wakeLock' in navigator&&runActive())RUN.lock=await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&runActive())wake()});
function openRunTracker(){if(!('geolocation' in navigator)){toast('GPS is not available in this browser');return}
 if(runActive()){showRunDlg();return}
 RUN={state:'ready',acc:0,t0:0,dist:0,pts:[],splits:[],last:null,watch:null,lock:null,gacc:null,tick:null};showRunDlg();startGps()}
function showRunDlg(){const plan=cardioOf()?cardioSession(today,((P().sch[pd(today).getDay()]||{}).c)||0):null;
 modal(`<h2>Track a run</h2>${plan?`<p class="mut">Today's plan: ${esc(plan)}</p>`:''}<div class="rt"><div class="rtime" id="rtT">0:00</div><div class="g3 rstats"><div><b id="rtD">0.00</b><span>km</span></div><div><b id="rtP">–:–</b><span>pace /km</span></div><div><b id="rtA">–:–</b><span>avg /km</span></div></div><div id="rtLeaf" class="rmap leaf"></div><svg id="rtMap" class="rmap" viewBox="0 0 300 150" role="img" aria-label="Your route" hidden></svg><div class="mut gps" id="rtGps">Finding GPS… step outside for the best signal.</div><div id="rtSplits" class="splits"></div></div>
 <div class="row nw"><button class="dbtn pri" id="rtGo" style="flex:1">Start</button></div><button class="dbtn" id="rtStop" hidden>Finish and save</button><button class="dbtn" id="rtDrop" hidden>Discard run</button>
 <p class="mut">Keep Level Up open with the screen on while you run. Phones pause GPS for web apps when the screen locks.</p>`);
 $('dlgX').onclick=()=>{if(runActive()){toast('Finish or discard the run first');$('rtDrop').hidden=false}else{stopGps();closeModal()}};
 $('rtGo').onclick=()=>{buzz(20);if(RUN.state==='ready'||RUN.state==='paused'){RUN.state='running';RUN.t0=Date.now();RUN.last=null;wake();$('rtGo').textContent='Pause';$('rtStop').hidden=false}else{RUN.acc+=Date.now()-RUN.t0;RUN.state='paused';$('rtGo').textContent='Resume'}runUI()};
 $('rtStop').onclick=finishRun;$('rtDrop').onclick=()=>{stopGps();RUN=null;closeModal();toast('Run discarded')};
 if(RUN.state!=='ready'){$('rtGo').textContent=RUN.state==='running'?'Pause':'Resume';$('rtStop').hidden=false}
 clearInterval(RUN.tick);RUN.tick=setInterval(runUI,1000);RUN.map=null;RUN.line=null;loadLeaflet().then(()=>{if(!$('rtLeaf')||!RUN)return;RUN.map=L.map('rtLeaf',{zoomControl:false,attributionControl:true}).setView([28.46,77.03],15);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(RUN.map);RUN.line=L.polyline([],{color:'#ff6a1a',weight:5}).addTo(RUN.map);RUN.dot=L.circleMarker([0,0],{radius:7,color:'#fff',fillColor:'#2a55ff',fillOpacity:1,weight:3});runUI()}).catch(()=>{if($('rtLeaf'))$('rtLeaf').hidden=true;if($('rtMap'))$('rtMap').hidden=false});runUI()}
function startGps(){RUN.watch=navigator.geolocation.watchPosition(p=>{if(!RUN)return;const c=p.coords;RUN.gacc=Math.round(c.accuracy);if(!RUN.gpos){RUN.gpos=[c.latitude,c.longitude];if(RUN.map)RUN.map.setView(RUN.gpos,16)}
  if(RUN.state==='running'&&c.accuracy<=35){const pt=[c.latitude,c.longitude,p.timestamp||Date.now()];
   if(RUN.last){const dd=hav(RUN.last,pt),dt=(pt[2]-RUN.last[2])/1000;if(dd<2)return runUI();if(dt>0&&dd/dt>8){RUN.last=pt;return}RUN.dist+=dd;while(RUN.dist>=(RUN.splits.length+1)*1000){RUN.splits.push(Math.round(runMs()/1000));buzz([40,60,40]);toast('Kilometre '+RUN.splits.length+' done!')}}
   RUN.last=pt;RUN.pts.push(pt)}
  runUI()},e=>{const m=e.code===1?'Location permission denied. Allow location for this site, then try again.':'GPS signal lost. Keep going, it will reconnect.';const g=$('rtGps');if(g)g.textContent=m;if(e.code===1&&RUN){RUN.denied=1}},{enableHighAccuracy:true,maximumAge:0,timeout:30000})}
function stopGps(){if(!RUN)return;if(RUN.watch!=null)navigator.geolocation.clearWatch(RUN.watch);clearInterval(RUN.tick);try{RUN.lock&&RUN.lock.release()}catch(e){}}
function runUI(){if(!RUN||!$('rtT'))return;const sec=runMs()/1000;$('rtT').textContent=mmss(sec);$('rtD').textContent=(RUN.dist/1000).toFixed(2);$('rtA').textContent=paceTxt(sec,RUN.dist);
 const P_=RUN.pts,n=P_.length;let cp='–:–';if(n>2){let j=n-1,dd=0;while(j>0&&(P_[n-1][2]-P_[j-1][2])<30000){dd+=hav(P_[j-1],P_[j]);j--}const dt=(P_[n-1][2]-P_[j][2])/1000;if(dd>15&&dt>0)cp=mmss(dt/(dd/1000))}$('rtP').textContent=RUN.state==='running'?cp:'–:–';
 if(!RUN.denied)$('rtGps').textContent=RUN.gacc==null?'Finding GPS… step outside for the best signal.':(RUN.gacc<=35?'GPS ready ±'+RUN.gacc+' m':'Weak GPS (±'+RUN.gacc+' m). Waiting for a better signal…')+(RUN.state==='paused'?' · paused':'');
 $('rtSplits').innerHTML=RUN.splits.map((t,i)=>`<span>km ${i+1}: <b>${mmss(t-(RUN.splits[i-1]||0))}</b></span>`).join('');
 if(RUN.map&&n){const ll=P_.map(p=>[p[0],p[1]]);RUN.line.setLatLngs(ll);RUN.dot.setLatLng(ll[n-1]).addTo(RUN.map);RUN.map.setView(ll[n-1],RUN.map.getZoom()<15?16:RUN.map.getZoom(),{animate:false})}else if(RUN.map&&RUN.last==null&&RUN.gpos){RUN.map.setView(RUN.gpos,16)}
 const svg=$('rtMap');if(n>1){const la=P_.map(p=>p[0]),lo=P_.map(p=>p[1]),a=Math.min(...la),b=Math.max(...la),c=Math.min(...lo),d=Math.max(...lo),k=Math.cos(a*Math.PI/180),sp=Math.max(b-a,(d-c)*k,1e-5),X=v=>150+((v-(c+d)/2)*k/sp)*130,Y=v=>75-((v-(a+b)/2)/sp)*130;
  svg.innerHTML=`<polyline points="${P_.map(p=>X(p[1]).toFixed(1)+','+Y(p[0]).toFixed(1)).join(' ')}" fill="none" stroke="var(--or)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(P_[n-1][1])}" cy="${Y(P_[n-1][0])}" r="6" fill="var(--bl)"/>`}}
function finishRun(){if(!RUN)return;if(RUN.state==='running'){RUN.acc+=Date.now()-RUN.t0;RUN.state='paused'}const sec=Math.round(runMs()/1000),km=Math.round(RUN.dist/10)/100;
 if(km<0.05){toast('Too short to save. Keep going or discard.');$('rtDrop').hidden=false;return}
 stopGps();const st=Math.max(1,Math.ceil(RUN.pts.length/150)),t0=RUN.pts.length?RUN.pts[0][2]:Date.now(),path=RUN.pts.filter((p,i)=>i%st===0||i===RUN.pts.length-1).map(p=>[+p[0].toFixed(5),+p[1].toFixed(5),Math.round((p[2]-t0)/1000)]);
 const best=Math.min(Infinity,...allDates().map(s=>S.days[s].run).filter(r=>r&&r.km>=4.95).map(r=>r.sec/r.km*5));
 const d=day(today);d.run={km,sec,gps:1,splits:RUN.splits,path,start:t0};RUN.state='done';const dn=autoSync(today);saveDay(today);buzz([50,50,120]);confetti();
 const pr=km>=4.95&&sec/km*5<best;postEvent('run','ran '+km+' km in '+mmss(sec)+' ('+mmss(sec/km)+'/km)'+(pr?' NEW 5K BEST!':''));
 modal(`<div class="lvup"><div class="chestbig">${ic('run')}</div><h2>${km} km in ${mmss(sec)}</h2><p>Average pace <b>${mmss(sec/km)}/km</b>${pr?'<br><b>New 5K best!</b>':''}</p><p class="mut">+10 XP${dn.includes('Cardio')?', cardio quest +50':''}</p><button class="dbtn pri" onclick="this.closest('dialog').close()">Nice</button></div>`);RUN=null;renderAll()}
$('dlg').addEventListener('cancel',e=>{if(runActive())e.preventDefault()});


let leafP=null;
function loadLeaflet(){if(window.L)return Promise.resolve();if(leafP)return leafP;leafP=new Promise((res,rej)=>{const l=document.createElement('link');l.rel='stylesheet';l.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';document.head.appendChild(l);const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';s.onload=()=>res();s.onerror=()=>{leafP=null;rej()};document.head.appendChild(s)});return leafP}
function gpxOf(s){const r=S.days[s].run,st=r.start||pd(s).getTime(),pts=(r.path||[]).map(p=>`<trkpt lat="${+p[0]}" lon="${+p[1]}"><time>${new Date(st+(+p[2]||0)*1000).toISOString()}</time></trkpt>`).join('');
 return`<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="Level Up" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>Level Up run ${s}</name></metadata><trk><name>Run ${s}</name><type>running</type><trkseg>${pts}</trkseg></trk></gpx>`}
function downloadGPX(s){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([gpxOf(s)],{type:'application/gpx+xml'}));a.download='level-up-run-'+s+'.gpx';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);toast('GPX saved. Upload it at strava.com/upload/select')}
function viewRun(s){const r=S.days[s].run;modal(`<h2>${r.km} km · ${mmss(r.sec)}</h2><p class="mut">${esc(s)} · ${mmss(r.sec/r.km)}/km</p><div id="rvMap" class="rmap leaf big"></div>${(r.splits||[]).length?`<div class="splits">${r.splits.map((t,i)=>`<span>km ${i+1}: <b>${mmss(t-(r.splits[i-1]||0))}</b></span>`).join('')}</div>`:''}${(r.path||[]).length>1?`<button class="dbtn" id="rvGpx">Export GPX (for Strava or other apps)</button>`:''}`);
 if($('rvGpx'))$('rvGpx').onclick=()=>downloadGPX(s);
 if((r.path||[]).length>1)loadLeaflet().then(()=>{if(!$('rvMap'))return;const ll=r.path.map(p=>[p[0],p[1]]),m=L.map('rvMap',{zoomControl:true});L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(m);const pl=L.polyline(ll,{color:'#ff6a1a',weight:5}).addTo(m);L.circleMarker(ll[0],{radius:6,color:'#fff',fillColor:'#0f8f55',fillOpacity:1,weight:2}).addTo(m);L.circleMarker(ll[ll.length-1],{radius:6,color:'#fff',fillColor:'#d0342c',fillOpacity:1,weight:2}).addTo(m);m.fitBounds(pl.getBounds(),{padding:[20,20]})}).catch(()=>{if($('rvMap'))$('rvMap').innerHTML='<p class="mut">Map could not load (offline?).</p>'});else $('rvMap').innerHTML='<p class="mut">No GPS route for this run (logged by hand).</p>'}
document.addEventListener('click',e=>{const v=e.target.closest('[data-run]');if(v)viewRun(v.dataset.run)});

/* ================= install helpers ================= */
let deferredPrompt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;if(tab==='today'&&!$('app').hidden)renderToday()});
function isIOS(){return/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function isStandalone(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

/* ================= boot ================= */
setInterval(()=>{if(P()&&booted)checkBadges()},5000);
async function afterAuth(){
 if(sb&&me.uid){try{await pull();await loadProfile()}catch(e){toast('Could not reach the server. Working offline.')}if(crew){subscribeCrew();loadCrew()}queueScore()}
 if(!S.plan){S.draft=S.draft||{};qi=0;renderOnb();return}
 prevBadges=null;checkBadges();enterApp()}
function hideSplash(){const sp=$('splash');if(!sp)return;let warm=false;try{warm=!!sessionStorage.getItem('lu_warm');sessionStorage.setItem('lu_warm','1')}catch(e){}
 const wait=warm||RM.matches?0:Math.max(0,1300-(performance.now()));setTimeout(()=>{sp.classList.add('out');setTimeout(()=>sp.remove(),450)},wait)}
async function boot(){setTimeout(hideSplash,0);loadLocal();today=ds(new Date());cur=today;
 if(sb){const{data}=await sb.auth.getSession();if(data.session){me.uid=data.session.user.id;me.email=data.session.user.email}
  sb.auth.onAuthStateChange((ev,s)=>{if(ev==='PASSWORD_RECOVERY'){modal(`<h2>New password</h2><input id="npw" type="password" minlength="8"><button class="dbtn pri" id="npwOk">Save</button>`);$('npwOk').onclick=async()=>{const{error}=await sb.auth.updateUser({password:$('npw').value});toast(error?error.message:'Password updated');closeModal()}}if(ev==='SIGNED_OUT'){me.uid=null}});
  if(!me.uid&&!S.offline){renderAuth();return}}
 afterAuth()}
boot();
window.LU_debug={S,dayXp,dayQuests};
})();
