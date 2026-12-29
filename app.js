'use strict';
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>dstr(new Date());
const pdate=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const addDays=(s,n)=>{const d=pdate(s);d.setDate(d.getDate()+n);return dstr(d)};
const dayDiff=(a,b)=>Math.round((pdate(b)-pdate(a))/864e5);
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return Number.isFinite(n)?n:0};
const r1=n=>Math.round(n*10)/10;
const clone=o=>JSON.parse(JSON.stringify(o??null));
const key=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
const MON=['січ','лют','бер','квіт','трав','черв','лип','серп','вер','жовт','лист','груд'];
const WD=['Пн','Вт','Ср','Чт','Пт','Сб','Нд'];
const fdate=s=>{const [y,m,d]=String(s).split('-').map(Number);return d+' '+MON[(m||1)-1]};
const fdt=ts=>fdate(dstr(new Date(ts)));
const ftime=ts=>{const d=new Date(ts);return pad(d.getHours())+':'+pad(d.getMinutes())};
const wdOf=s=>(pdate(s).getDay()+6)%7+1;
const MOOD=['','Погано','Так собі','Норм','Добре','Вогонь'];
const PARTS=['Плече','Лікоть','Кисть','Шия','Спина','Поперек','Коліно','Стегно','Інше'];
const LBL={kcal:'Ккал',p:'Білки',f:'Жири',c:'Вугл.'};
const MEALS=[['breakfast','Сніданок'],['lunch','Обід'],['dinner','Вечеря'],['snack','Перекус']];
const KINDS=[['daily','Щодня'],['month','Числа місяця'],['week','Дні тижня'],['every','Кожні N днів'],['dates','Окремі дати']];
const DEF={restSet:60,restEx:120,sets:4,goals:{kcal:2500,p:200,f:85,c:240}};
const merge=v=>({...DEF,...(v||{}),goals:{...DEF.goals,...((v&&v.goals)||{})}});
const COLS=['plans','workouts','food','meds','medlog','menus','shelf'];
const SORT={plans:(a,b)=>(b.t||0)-(a.t||0),workouts:(a,b)=>(b.start||0)-(a.start||0),food:(a,b)=>(b.t||0)-(a.t||0),meds:(a,b)=>(a.t||0)-(b.t||0),medlog:(a,b)=>(b.t||0)-(a.t||0),menus:(a,b)=>(a.o||0)-(b.o||0),shelf:(a,b)=>(a.o||0)-(b.o||0)};

const LS={get(k,d){try{const v=localStorage.getItem('forma:'+k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{v==null?localStorage.removeItem('forma:'+k):localStorage.setItem('forma:'+k,JSON.stringify(v));return true}catch(e){toast('Пам’ять телефону переповнена. Зроби копію даних.');return false}}};
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const autoMeal=()=>{const h=new Date().getHours();return h<11?'breakfast':h<16?'lunch':h<21?'dinner':'snack'};

const S={base:today(),tab:LS.get('tab','food'),settings:merge(LS.get('settings',null)),active:LS.get('active',null),rest:null,day:today(),imp:'',draft:null,scan:null,fq:'',meal:autoMeal(),statEx:'',sheet:null,open:{},confirm:'',newEx:'',iw:undefined,ir:undefined,finished:false,histN:15,md:null,impMsg:'',ft:'',res:[],acRes:{}};
for(const n of COLS)S[n]=LS.get(n,[]).sort(SORT[n]);
if(S.active){const u=LS.get('activeUi',null);if(u&&u.cur===S.active.cur){if(u.rest&&u.rest.end>Date.now())S.rest=u.rest;S.iw=u.iw??undefined;S.ir=u.ir??undefined}
 if(Date.now()-lastAct(S.active)>12*3600e3)S.stale=true;S.tab='train'}
try{if(!localStorage.getItem('forma:tpl1')){const r='16/12/10/10',p={name:'Груди, плечі, спина',ex:[['Розводка гантель',r],['Віджимання','макс'],['Жим штанги лежачи',r],['Жим штанги стоячи',r],['Махи в сторону гантель',r],['Махи перед собою штанги',r],['Тяга штанги в нахилі',r],['Тяга гантель в нахилі по одній руці',r]].map(([name,reps])=>({name,sets:4,reps,weight:'',note:''})),t:Date.now()};
 if(!S.plans.some(x=>x.name===p.name))put('plans',newId(),p);localStorage.setItem('forma:tpl1','1')}}catch(e){}
try{if(!localStorage.getItem('forma:menus1')){const it=(name,g,kcal,f,c,p)=>{const k=100/g;return{name,g,kcal:r1(kcal*k),p:r1(p*k),f:r1(f*k),c:r1(c*k)}};
 const egg=it('Яйце (3 великі)',150,220,14.91,1.16,18.87),kasha80=it('Каша гречана',80,104,1.93,19.87,3.63),kasha=it('Каша гречана',100,130,2.41,24.84,4.54),veg=it('Метро овочі заморожені',100,36,0,5,1.7);
 [['','breakfast',[egg,kasha80,veg]],['','lunch',[it('Куряче філе',400,440,4.96,0,92.36),kasha,veg]],['','dinner',[kasha,it('Куряче філе',200,220,2.48,0,46.18),veg]],['','snack',[it('Творог 9%',150,235,13.5,4.48,24.01)]]].forEach(([name,meal,items],i)=>put('menus',newId(),{name,meal,items,o:i+1,t:Date.now()}));
 localStorage.setItem('forma:menus1','1')}}catch(e){}
const SHELVES=[['protein','Білок'],['side','Гарнір'],['veg','Овочі'],['extra','Додатки'],['snack','Перекус']];
try{if(!localStorage.getItem('forma:shelf1')){[
 ['protein','Куряче філе (сире)',200,110,23.1,1.2,0],['protein','Яйця',150,146.7,12.6,9.9,0.8],['protein','Омлет',150,184,9.6,15.4,1.9],['protein','Творог 9%',150,156.7,16,9,3],
 ['side','Гречка (суха)',80,313,12.6,3.3,62.1],['side','Рис (сухий)',80,344,6.7,0.7,78.9],['side','Кускус (сухий)',80,376,12.8,0.6,77.4],['side','Макарони (сухі)',80,350,10.4,1.1,71.5],['side','Картопляне пюре',200,106,2.5,4.2,14.7],['side','Картопля варена',200,82,2,0.4,17],
 ['veg','Овочі заморожені',150,36,1.7,0,5],['veg','Овочі свіжі',150,18,0.9,0.1,3.5],
 ['extra','Лаваш',60,275,9,1.2,56],['extra','Соус (кетчуп)',15,93,1.8,0.1,22],['extra','Солені огірки',100,15,1,0,3],['extra','Горіхи волоські',30,654,15.2,65.2,7],
 ['snack','Яблуко',180,47,0.4,0.4,9.8],['snack','Сік яблучний',250,46,0.5,0.1,11.3]
 ].forEach(([cat,name,g,kcal,p,f,c],i)=>put('shelf',newId(),{cat,name,g,kcal,p,f,c,o:i+1,t:Date.now()}));localStorage.setItem('forma:shelf1','1')}}catch(e){}
try{if(!localStorage.getItem('forma:fav1')){for(const m of S.menus.slice()){let ch=false;const items=(m.items||[]).map(x=>{if(/гречан/i.test(x.name)&&Math.round(num(x.kcal))===130){ch=true;return{...x,name:'Гречка (суха)',kcal:313,p:12.6,f:3.3,c:62.1}}return x});if(ch)put('menus',m.id,{...m,items})}
 if(!S.menus.some(m=>/шаурм/i.test(m.name||'')))put('menus',newId(),{name:'Шаурма',meal:'lunch',items:[{name:'Лаваш',g:60,kcal:275,p:9,f:1.2,c:56},{name:'Куряче філе (сире)',g:150,kcal:110,p:23.1,f:1.2,c:0},{name:'Соус (кетчуп)',g:15,kcal:93,p:1.8,f:0.1,c:22}],o:Math.max(0,...S.menus.map(m=>m.o||0))+1,t:Date.now()});
 localStorage.setItem('forma:fav1','1')}}catch(e){}
try{if(!localStorage.getItem('forma:pcs1')){for(const x of S.shelf.slice())if(/^яйц/i.test(x.name)&&!num(x.pc))put('shelf',x.id,{...x,pc:50,n:3,g:150});
 for(const m of S.menus.slice()){let ch=false;const items=(m.items||[]).map(x=>{if(/^яйц|яйце/i.test(x.name)&&!num(x.pc)){ch=true;const pcs=Math.max(1,Math.round(num(x.g)/50));return{...x,name:'Яйця',pc:50,pcs,g:pcs*50}}return x});if(ch)put('menus',m.id,{...m,items})}
 localStorage.setItem('forma:pcs1','1')}}catch(e){}
let dirty=0,ac=null,tt=null;

function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>{t.hidden=true},2800)}
function put(n,id,obj){obj=clone(obj);delete obj.id;const arr=S[n].filter(x=>x.id!==id);arr.push({...obj,id});arr.sort(SORT[n]);S[n]=arr;LS.set(n,arr)}
function del(n,id){S[n]=S[n].filter(x=>x.id!==id);LS.set(n,S[n])}
function saveActive(){LS.set('active',S.active);LS.set('activeUi',S.active?{rest:S.rest,iw:S.iw,ir:S.ir,cur:S.active.cur}:null)}
function lastAct(A){let t=A.start||0;for(const e of A.ex||[])for(const s of e.sets||[])t=Math.max(t,s.t||0);for(const p of A.pains||[])t=Math.max(t,p.t||0);return t}

/* ---------- helpers ---------- */
const target=e=>parseInt(e.sets_n)||S.settings.sets||4;
const vol=w=>(w.ex||[]).reduce((s,e)=>s+(e.sets||[]).reduce((a,x)=>a+num(x.w)*num(x.r),0),0);
const fmtSet=s=>(num(s.w)?r1(num(s.w))+' кг × ':'')+num(s.r);
const left=()=>S.rest?Math.max(0,(S.rest.end-Date.now())/1000):0;
const fmtT=l=>{const s=Math.ceil(l);return Math.floor(s/60)+':'+pad(s%60)};
function bestOf(sets){return sets.reduce((b,s)=>num(s.w)>num(b.w)||(num(s.w)===num(b.w)&&num(s.r)>num(b.r))?s:b,sets[0])}
function lastFor(name){const k=key(name);for(const w of S.workouts){const e=(w.ex||[]).find(x=>key(x.name)===k&&x.sets&&x.sets.length);if(e)return e.sets[e.sets.length-1]}return null}
function histFor(name){const k=key(name);let last=null,max=null;for(const w of S.workouts){const e=(w.ex||[]).find(x=>key(x.name)===k&&x.sets&&x.sets.length);if(!e)continue;const best=bestOf(e.sets);if(!last)last={...best,t:w.start};if(!max||num(best.w)>num(max.w)||(num(best.w)===num(max.w)&&num(best.r)>num(max.r)))max={...best,t:w.start}}return{last,max}}
function histBig(name){const h=histFor(name);if(!h.last)return '<p class=hist>Ця вправа в тебе вперше</p>';return `<p class=hist>Минулого разу: <b>${esc(fmtSet(h.last))}</b> · ${esc(fdt(h.last.t))}<br>Рекорд: <b>${esc(fmtSet(h.max))}</b> · ${esc(fdt(h.max.t))}</p>`}
function histSmall(name){const h=histFor(name);if(!h.last)return '';return `<small class=hist>минулого разу ${esc(fmtSet(h.last))} · рекорд ${esc(fmtSet(h.max))}</small>`}
function repList(r){return String(r||'').split(/[\/,;]/).map(x=>parseInt(x)).filter(n=>n>0)}
function prefill(e){const rl=repList(e.reps);if(e.sets.length){const s=e.sets[e.sets.length-1];return{w:s.w,r:rl.length>1?(rl[e.sets.length]??rl[rl.length-1]):s.r}}const h=lastFor(e.name);return{w:e.weight||(h&&h.w)||'',r:rl[0]||(h&&h.r)||''}}
function nextIdx(){const A=S.active;for(let i=A.cur+1;i<A.ex.length;i++)if(A.ex[i].sets.length<target(A.ex[i]))return i;for(let i=0;i<A.ex.length;i++)if(i!==A.cur&&A.ex[i].sets.length<target(A.ex[i]))return i;return -1}
function confirmBtn(act,id,label){return S.confirm===act+':'+id?`<button class=danger data-a="${act}" data-i="${esc(id)}">Точно ${label.toLowerCase()}?</button>`:`<button class=ghost data-a=ask data-i="${esc(act+':'+id)}">${label}</button>`}
function tot(items){return items.reduce((t,x)=>{const k=num(x.g)/100;t.kcal+=num(x.kcal)*k;t.p+=num(x.p)*k;t.f+=num(x.f)*k;t.c+=num(x.c)*k;return t},{kcal:0,p:0,f:0,c:0})}
function exNames(){const m=new Map();for(const w of S.workouts)for(const e of (w.ex||[]))if(e.sets&&e.sets.length){const k=key(e.name);const o=m.get(k)||{n:e.name,c:0};o.c++;m.set(k,o)}return [...m.values()].sort((a,b)=>b.c-a.c).map(o=>o.n)}
function series(name){const k=key(name);return S.workouts.slice().reverse().map(w=>{const e=(w.ex||[]).find(x=>key(x.name)===k&&x.sets&&x.sets.length);if(!e)return null;const best=bestOf(e.sets);return{t:w.start,y:num(best.w),best,v:e.sets.reduce((a,s)=>a+num(s.w)*num(s.r),0)}}).filter(Boolean)}

/* ---------- meds schedule ---------- */
function dueOn(m,d){if(m.off)return false;if(m.start&&d<m.start)return false;if(m.end&&d>m.end)return false;
 switch(m.kind){case 'daily':return true;
  case 'month':return (m.days||[]).includes(pdate(d).getDate());
  case 'week':return (m.wd||[]).includes(wdOf(d));
  case 'every':{const n=parseInt(m.n)||1;const s=m.start||d;const k=dayDiff(s,d);return k>=0&&k%n===0}
  case 'dates':return (m.dates||[]).includes(d);
  default:return false}}
function slots(d){const out=[];for(const m of S.meds)if(dueOn(m,d))for(const tm of (m.times&&m.times.length?m.times:['']))out.push({m,tm,d,k:m.id+'|'+d+'|'+tm});return out.sort((a,b)=>(a.tm||'99').localeCompare(b.tm||'99')||a.m.name.localeCompare(b.m.name))}
const logOf=k=>S.medlog.find(l=>l.k===k);
function schedText(m){const t=m.times&&m.times.length?' о '+m.times.join(', '):'';let s='';
 switch(m.kind){case 'daily':s='щодня';break;case 'month':s=(m.days||[]).join(', ')+' числа';break;case 'week':s=(m.wd||[]).map(i=>WD[i-1]).join(', ');break;case 'every':s='кожні '+(parseInt(m.n)||1)+' дн. з '+fdate(m.start||today());break;case 'dates':s=(m.dates||[]).map(fdate).join(', ');break}
 return s+t+(m.end?' · до '+fdate(m.end):'')}
function parseTimes(t){return [...new Set(String(t||'').split(/[,;\s]+/).map(x=>x.trim().replace('.',':')).filter(Boolean).map(x=>{const m=x.match(/^(\d{1,2})(?::(\d{2}))?$/);if(!m)return null;const h=+m[1],mi=+(m[2]||0);return h<24&&mi<60?pad(h)+':'+pad(mi):null}))].filter(Boolean).sort()}

/* ---------- audio, wake ---------- */
function unlockAudio(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch(e){}}
function beep(f,d){if(!ac)return;try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.03)}catch(e){}}
function wake(){try{const p=navigator.wakeLock&&navigator.wakeLock.request('screen');if(p&&p.catch)p.catch(()=>{})}catch(e){}}

/* ---------- views: train ---------- */
function vTrain(){
 if(S.active)return vActive();
 if(S.draft)return vDraft();
 const lw=S.workouts[0];
 return `<section class=hero>
 <h1>Тренування</h1>
 <p class=sub>${lw?'Останнє: '+esc(fdt(lw.start))+' · '+esc(lw.name||'без плану'):'Додай план від тренера або почни без плану'}</p>
 ${S.plans.map(p=>`<article class=plan><h3>${esc(p.name)}</h3><p>${(p.ex||[]).map(e=>esc(e.name)).join(' · ')}</p>
 <div class=row><button class="btn" data-a=start data-i="${esc(p.id)}">Почати</button><button class=ghost data-a=editPlan data-i="${esc(p.id)}">Змінити</button>${confirmBtn('delPlan',p.id,'Видалити')}</div></article>`).join('')}
 <div class=row><button class="${S.plans.length?'ghost':'btn big'}" data-a=start>Почати без плану</button></div>
 </section>
 <section class=card>
 <h2>План від тренера</h2>
 <p class=muted>Встав текст, по рядку на вправу: «Жим штанги лежачи 16/12/10/10», «Тяга 1 по 13, 4 по 20» або «Віджимання 4 на максимум». Назви перевіряю на помилки.</p>
 <textarea data-b=imp rows=6 placeholder="Розводка гантель 16/12/10/10&#10;Віджимання 4 на максимум">${esc(S.imp)}</textarea>
 <div class=row><button class=btn data-a=parse>Розібрати</button><button class=ghost data-a=newPlan>Скласти вручну</button></div>
 </section>
 <section><h2>Історія</h2>${S.workouts.length?S.workouts.slice(0,S.histN).map(wCard).join('')+(S.workouts.length>S.histN?'<button class=link data-a=more15>Показати ще</button>':''):'<p class=muted>Тут з’являться завершені тренування.</p>'}</section>`}

function cardioLine(w,m,n){m=String(m??'').trim();n=String(n??'').trim();if(!m&&!n)return '';return '+кардіо'+(m?' '+m+(/^[\d.,]+$/.test(m)?' хв':''):'')+(n?(m?', ':' ')+n:'')}
function report(w,m,n){if(m===undefined){m=w.cardioMin??'';n=w.cardioNote??'';if(!m&&!n&&w.cardio)n=w.cardio}
 const L=[];let k=0;
 (w.ex||[]).forEach(e=>{if(!(e.sets&&e.sets.length))return;k++;const g=setGroups(e).map(seg=>seg.map(z=>z.t).join('')).join(', ');const h=histFor(e.name),mx=h.max?num(h.max.w):0;
  L.push(`${k}. ${g}`+(mx>0?` (макс ${String(r1(mx)).replace('.',',')}кг)`:''))});
 const c=cardioLine(w,m,n);if(c)L.push('','',c);
 return L.join('\n')}
function openRep(id){const w=S.workouts.find(x=>x.id===id);if(!w)return;closeFocus();let m=w.cardioMin??'',n=w.cardioNote??'';if(!m&&!n&&w.cardio)n=w.cardio;S.sheet={k:'rep',id,cm:m,cn:n};render(true)}
function shareReport(id){const w=S.workouts.find(x=>x.id===id);if(!w)return;const sh=S.sheet&&S.sheet.k==='rep'&&S.sheet.id===id?S.sheet:null;if(sh){const m=String(sh.cm||'').trim().slice(0,20),n=String(sh.cn||'').trim().slice(0,200);if(m)w.cardioMin=m;else delete w.cardioMin;if(n)w.cardioNote=n;else delete w.cardioNote;delete w.cardio;put('workouts',w.id,w)}const text=report(w);
 const copy=()=>{const ok=()=>toast('Звіт скопійовано. Встав у чат тренеру.');const manual=()=>{toast('Виділи текст і скопіюй')};
  try{navigator.clipboard.writeText(text).then(ok,manual)}catch(e){manual()}};
 if(navigator.share){navigator.share({text}).catch(e=>{if(!e||e.name!=='AbortError')copy()});return}
 copy()}
/* ---------- report as a picture of the card ---------- */
function perHand(n){n=String(n||'');return !/одній руці/i.test(n)&&/гантел|кросовер|на кожну руку|на руку/i.test(n)}
function planReps(e){const src=e.plan||((String(e.name||'').match(/(\d+(?:\s*\/\s*\d+)+)\s*$/)||[])[1])||'';return /макс/i.test(src)?[]:repList(src)}
function setGroups(e){const pl=planReps(e),S_=e.sets||[],G=[];
 S_.forEach((z,i)=>{const wv=+z.w||0,r=+z.r||0,want=pl.length?pl[Math.min(i,pl.length-1)]:0,ok=want>0?r>=want:null;const g=G[G.length-1];if(g&&g.w===wv)g.s.push({r,ok});else G.push({w:wv,s:[{r,ok}]})});
 return G.map(g=>{const kg=g.w>0?String(r1(g.w)).replace('.',',')+'кг':'';const all=g.s.every(s=>s.ok===true),short=g.s.some(s=>s.ok===false);
  if(!kg)return [{t:g.s.map(s=>s.r).join(', '),c:short?'ac':'ink'}];
  if(all)return [{t:kg+' ',c:'ink'},{t:'+'.repeat(g.s.length),c:'ac'}];
  return [{t:kg+' ',c:'ink'},{t:'('+g.s.map(s=>s.r).join(',')+')',c:short?'ac':'mu'}]})}
function cardPNG(w,m,n){const c=document.createElement('canvas'),x=c.getContext&&c.getContext('2d');if(!x)return null;
 if(m===undefined){m=w.cardioMin??'';n=w.cardioNote??'';if(!m&&!n&&w.cardio)n=w.cardio}
 const SC=3,W=380,P=18,FF='Manrope, system-ui, -apple-system, sans-serif',F=(wt,sz)=>`${wt} ${sz}px ${FF}`;
 const INK='#f5f2ed',MU='#a39d95',AC='#F39200',COL={ink:INK,mu:MU,ac:AC};
 const gF=F(600,15),nF=F(800,15),pF=F(600,11),dF=F(400,12),cF=F(600,15);
 const R=[];let k=0;
 for(const e of (w.ex||[]).filter(e=>e.sets&&e.sets.length)){k++;
  const h=histFor(e.name),mx=Math.max(h.max?num(h.max.w):0,...e.sets.map(z=>+z.w||0));
  const pill=mx>0?'макс '+String(r1(mx)).replace('.',',')+' кг':'';x.font=pF;const pw=pill?x.measureText(pill).width+16:0;
  const lab=k+'.';x.font=nF;const nw=x.measureText(lab+' ').width;const lim=W-2*P-nw-(pw?pw+10:0);
  const toks=setGroups(e),lines=[[]];let lw=0;x.font=gF;const sepW=x.measureText(', ').width;
  for(const t of toks){let tw=0;for(const s_ of t)tw+=x.measureText(s_.t).width;const cur0=lines[lines.length-1];
   if(cur0.length&&lw+sepW+tw>lim){lines.push([]);lw=0}const cur=lines[lines.length-1];if(cur.length){cur.push({t:', ',c:'mu'});lw+=sepW}cur.push(...t);lw+=tw}
  R.push({lab,nw,pill,pw,lines})}
 const cl=cardioLine(w,m,n);
 const LH=26;let H=P+16+6;for(const r of R)H+=r.lines.length*LH+4;if(cl)H+=14+LH;H+=P-4;
 c.width=W*SC;c.height=Math.ceil(H*SC);x.scale(SC,SC);
 const rr=(X,Y,w_,h_,r)=>{x.beginPath();x.moveTo(X+r,Y);x.lineTo(X+w_-r,Y);x.quadraticCurveTo(X+w_,Y,X+w_,Y+r);x.lineTo(X+w_,Y+h_-r);x.quadraticCurveTo(X+w_,Y+h_,X+w_-r,Y+h_);x.lineTo(X+r,Y+h_);x.quadraticCurveTo(X,Y+h_,X,Y+h_-r);x.lineTo(X,Y+r);x.quadraticCurveTo(X,Y,X+r,Y);x.closePath()};
 rr(0,0,W,H,18);x.fillStyle='#1a1a1a';x.fill();x.strokeStyle='#2e2e2e';x.lineWidth=1;x.stroke();
 x.textBaseline='alphabetic';let y=P+12;
 x.font=dF;x.fillStyle=MU;x.fillText(fdt(w.start),P,y);x.font=F(800,12);x.fillStyle=AC;x.textAlign='right';x.fillText('Форма',W-P,y);x.textAlign='left';y+=10;
 for(const r of R){let first=true;for(const ln of r.lines){y+=LH;if(first){x.font=nF;x.fillStyle=AC;x.fillText(r.lab,P,y-7);
    if(r.pill){x.font=pF;x.strokeStyle='#555';x.lineWidth=1;rr(W-P-r.pw+.5,y-22.5,r.pw-1,19,9.5);x.fillStyle='#232323';x.fill();x.stroke();x.fillStyle=MU;x.textAlign='center';x.fillText(r.pill,W-P-r.pw/2,y-9);x.textAlign='left'}}
   let X=P+r.nw;for(const s_ of ln){x.font=gF;x.fillStyle=COL[s_.c];x.fillText(s_.t,X,y-7);X+=x.measureText(s_.t).width}first=false}y+=4}
 if(cl){y+=14+LH;x.font=cF;x.fillStyle=AC;x.fillText('+',P,y-7);x.fillStyle=INK;x.fillText(cl.slice(1),P+x.measureText('+').width,y-7)}
 try{return c.toDataURL('image/png')}catch(e){return null}}
function dataBlob(u){const s=atob(u.split(',')[1]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:'image/png'})}
function closeFocus(){const f=$('#focus');if(f)f.remove()}
function openFocus(id,url){const w=S.workouts.find(x=>x.id===id);if(!w)return;url=url||cardPNG(w);if(!url){shareReport(id);return}closeFocus();
 const f=document.createElement('div');f.id='focus';f.className='focus';f.innerHTML=`<img src="${url}" alt="Тренування ${esc(fdt(w.start))}"><div class=frow><button class=btn data-a=repImg data-i="${esc(id)}">Надіслати тренеру</button><button class=ghost data-a=rep data-i="${esc(id)}">Текстом</button></div><p class=fhint>Утримуй картинку, щоб зберегти. Торкнись поза нею, щоб закрити.</p>`;
 document.body.appendChild(f);try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}
function saveRepCardio(id){const sh=S.sheet&&S.sheet.k==='rep'&&S.sheet.id===id?S.sheet:null,w=S.workouts.find(x=>x.id===id);if(!sh||!w)return;const m=String(sh.cm||'').trim().slice(0,20),n=String(sh.cn||'').trim().slice(0,200);if(m)w.cardioMin=m;else delete w.cardioMin;if(n)w.cardioNote=n;else delete w.cardioNote;delete w.cardio;put('workouts',w.id,w)}
function shareImg(id){const w=S.workouts.find(x=>x.id===id);if(!w)return;saveRepCardio(id);const url=cardPNG(w);if(!url){shareReport(id);return}
 let file=null;try{file=new File([dataBlob(url)],'trenuvannia-'+dstr(new Date(w.start))+'.png',{type:'image/png'})}catch(e){}
 const can=file&&navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}));
 const fallback=()=>{if($('#focus'))toast('Утримуй картинку, далі «Поділитися» або «Зберегти»');else openFocus(id,url)};
 if(!can){fallback();return}
 navigator.share({files:[file]}).then(closeFocus,e=>{if(!e||e.name!=='AbortError')fallback()})}
let lp=null;
function lpStart(e){if(lp&&lp.fired)lp=null;const card=e.target.closest&&e.target.closest('.wc[data-w]');if(!card||e.target.closest('button:not(.wh),a,input'))return;
 lp={id:card.dataset.w,x:e.clientX,y:e.clientY,fired:false,t:setTimeout(()=>{if(!lp)return;lp.fired=true;card.classList.add('press');setTimeout(()=>card.classList.remove('press'),250);openRep(lp.id)},450)}}
function lpEnd(){if(lp&&!lp.fired){clearTimeout(lp.t);lp=null}}
document.addEventListener('pointerdown',lpStart);
document.addEventListener('pointermove',e=>{if(lp&&!lp.fired&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>10){clearTimeout(lp.t);lp=null}});
document.addEventListener('pointerup',lpEnd);document.addEventListener('pointercancel',lpEnd);document.addEventListener('scroll',lpEnd,{passive:true});
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('.wc[data-w]'))e.preventDefault()});
document.addEventListener('click',e=>{if(lp&&lp.fired){lp=null;e.preventDefault();e.stopPropagation();return}if(e.target.id==='focus'){closeFocus()}},true);

function wCard(w){const open=S.open[w.id];const min=Math.max(1,Math.round(((w.end||w.start)-w.start)/60000));
 const hurt=[...new Set([...(w.hurt||[]),...(w.pains||[]).map(p=>p.part)])];
 return `<article class=wc data-w="${esc(w.id)}"><button class=wh data-a=toggle data-i="${esc(w.id)}" aria-expanded="${open?'true':'false'}"><b>${esc(fdt(w.start))} · ${esc(w.name||'Без плану')}</b><span class=muted>${min} хв · ${Math.round(vol(w))} кг загалом${w.mood?' · настрій: '+MOOD[w.mood]:''}</span>${hurt.length?`<span class=warn>Боліло: ${esc(hurt.join(', '))}</span>`:''}</button>
 ${open?`<div class=wd>${(w.ex||[]).filter(e=>e.sets&&e.sets.length).map(e=>`<p><b>${esc(e.name)}</b><br><span class=muted>${e.sets.map(s=>esc(fmtSet(s))).join(' · ')}</span></p>`).join('')}${(w.pains||[]).length?`<p class=warn>${w.pains.map(p=>esc(p.part+(p.side?' ('+p.side.toLowerCase()+')':'')+(p.note?': '+p.note:'')+(p.ex?' — на «'+p.ex+'»':''))).join('<br>')}</p>`:''}${w.note?`<p class=muted>${esc(w.note)}</p>`:''}${w.cardio?`<p><b>Кардіо:</b> ${esc(w.cardio)} <button class=link data-a=cardio data-i="${esc(w.id)}">Змінити</button></p>`:`<div class=row><button class=ghost data-a=cardio data-i="${esc(w.id)}">+ Кардіо</button></div>`}<div class=row><button class=btn data-a=repImg data-i="${esc(w.id)}">Звіт тренеру</button><button class=ghost data-a=look data-i="${esc(w.id)}">Переглянути</button></div><div class=row><button class=link data-a=rep data-i="${esc(w.id)}">Надіслати текстом</button>${confirmBtn('delW',w.id,'Видалити')}</div></div>`:''}</article>`}

/* ---------- exercise links and videos ---------- */
function normUrl(u){u=String(u||'').trim();if(!u)return '';if(!/^https?:\/\//i.test(u)){if(/^[\w-]+(\.[\w-]+)+(\/|$)/.test(u))u='https://'+u;else return ''}try{const x=new URL(u);return /^https?:$/.test(x.protocol)?x.href:''}catch(e){return ''}}
function howTo(e){let url=e.url||'',vid=e.vid||'';if(!url||!vid){const k=key(e.name);for(const p of S.plans)for(const x of (p.ex||[]))if(key(x.name)===k){if(!url&&x.url)url=x.url;if(!vid&&x.vid)vid=x.vid}}return{url,vid}}
const animId=n=>(window.FormaAnim&&FormaAnim.match(n))||'';
function howBtns(e){const h=howTo(e),aid=animId(e.name);if(!h.url&&!h.vid&&!aid)return '';return `<div class=row>${aid?`<button class=ghost data-a=anim data-i="${aid}">▶ Як робити</button>`:''}${h.vid?`<button class=ghost data-a=vPlay data-i="${esc(h.vid)}" data-j="${esc(e.name)}">▶ Твоє відео</button>`:''}${h.url?`<a class=ghost href="${esc(h.url)}" target=_blank rel=noopener>Посилання ↗</a>`:''}</div>`}
const VDB={db:null,open(){return this.db||(this.db=new Promise((res,rej)=>{const r=indexedDB.open('forma-video',1);r.onupgradeneeded=()=>r.result.createObjectStore('v');r.onsuccess=()=>res(r.result);r.onerror=()=>{this.db=null;rej(r.error)}}))},
 async tx(mode,fn){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction('v',mode),q=fn(t.objectStore('v'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})},
 put(k,b){return this.tx('readwrite',s=>s.put(b,k))},get(k){return this.tx('readonly',s=>s.get(k))},del(k){return this.tx('readwrite',s=>s.delete(k))},keys(){return this.tx('readonly',s=>s.getAllKeys())}};
const mb=n=>n<104858?'менше 0.1 МБ':(n/1048576).toFixed(n<10485760?1:0)+' МБ';
async function addVideo(i,file){if(!file||!S.draft||!S.draft.ex[+i])return;const x=S.draft.ex[+i];
 if(!/^video\//.test(file.type||'')&&!/\.(mp4|mov|m4v|webm)$/i.test(file.name||'')){toast('Це не відео');return}
 x.vbusy=1;render(true);const id='v'+newId();
 try{await VDB.put(id,file);x.vid=id;x.vsize=file.size;delete x.vbusy;toast(file.size>60*1048576?'Відео додано, але воно велике ('+mb(file.size)+'). Краще коротші ролики.':'Відео додано');}
 catch(e){delete x.vbusy;toast('Не вдалося зберегти відео. Може, на телефоні мало місця.')}
 render(true)}
async function gcVideos(){try{const used=new Set();for(const p of S.plans)for(const x of (p.ex||[]))if(x.vid)used.add(x.vid);if(S.draft)for(const x of S.draft.ex)if(x.vid)used.add(x.vid);if(S.active)for(const x of S.active.ex)if(x.vid)used.add(x.vid);
 for(const k of await VDB.keys())if(!used.has(k))await VDB.del(k)}catch(e){}}
let vUrl=null;
async function playVideo(id,name){try{const b=await VDB.get(id);if(!b){toast('Відео не знайшов на цьому телефоні. Додай його ще раз у плані.');return}if(vUrl)URL.revokeObjectURL(vUrl);vUrl=URL.createObjectURL(b);S.sheet={k:'vid',src:vUrl,name};render(true)}catch(e){toast('Не вдалося відкрити відео')}}

function vActive(){
 const A=S.active,e=A.ex[A.cur];
 if(S.stale){const done=A.ex.reduce((n,x)=>n+x.sets.length,0);return `<section class=card><h2>Незакінчене тренування</h2><p>${esc(A.name||'Без плану')} · почав ${esc(fdt(A.start))} · ${done} підх. записано.</p><p class=muted>Минуло більше 12 годин. Продовжити, зберегти як є чи скинути?</p>
 <div class=row><button class="btn big" data-a=staleGo>Продовжити</button></div><div class=row><button class=ghost data-a=finish>Завершити і зберегти</button>${S.confirm==='discard'?'<button class=danger data-a=discard>Точно скинути?</button>':'<button class=ghost data-a=ask data-i=discard>Скинути</button>'}</div></section>`}
 let top='';
 if(S.rest){const r=S.rest;top=`<div class=timer><svg viewBox="0 0 200 200" class=ring aria-hidden=true><circle cx=100 cy=100 r=90 class=trk /><circle cx=100 cy=100 r=90 class=prg id=rp pathLength=100 /></svg><div class=tt><span class=lbl>${r.kind==='ex'?'Відпочинок перед новою вправою':'Відпочинок'}</span><b id=rt>${fmtT(left())}</b><span class=lbl>Далі: ${esc(e?e.name+' · підхід '+(e.sets.length+1):'')}</span></div></div>
 <div class=row><button class="btn big" data-a=skip>Пропустити відпочинок</button><button class=ghost data-a=plus30>+30 с</button></div>`}
 if(e){const n=e.sets.length+1,t=target(e),pre=prefill(e);
  top+=`<div class=now><span class=lbl>Вправа ${A.cur+1} з ${A.ex.length} · підхід ${n} з ${t}${n>t?' (додатковий)':''}</span><h1>${esc(e.name)}</h1>${e.reps||e.weight||e.note?`<p class=muted>План: ${t}×${esc(e.reps||'?')}${e.weight?' · '+esc(e.weight)+' кг':''}${e.note?' · '+esc(e.note):''}</p>`:''}${histBig(e.name)}${howBtns(e)}
  <div class=inp2><label>Вага, кг<input id=iw inputmode=decimal data-b=iw value="${esc(S.iw??pre.w)}"></label><label>Повтори<input id=ir inputmode=numeric data-b=ir value="${esc(S.ir??pre.r)}"></label></div>
  ${S.rest?'':'<button class="btn big" data-a=setDone>Підхід виконано</button>'}</div>`}
 else top+=`<div class=now><h1>Додай першу вправу</h1><p class=muted>Впиши назву внизу.</p></div>`;
 return `<section>${top}
 <div class=row><button class=ghost data-a=pain>Щось заболіло</button><button class=ghost data-a=finish>Завершити</button></div>
 ${A.pains.length?`<p class=warn>Записано: ${A.pains.map(p=>esc(p.part+(p.side?' ('+p.side.toLowerCase()+')':''))).join(', ')}</p>`:''}
 <h2>Вправи</h2><ol class=exl>${A.ex.map((x,i)=>`<li class="${i===A.cur?'on':''} ${x.sets.length>=target(x)?'done':''}"><button data-a=goEx data-i=${i}><span>${esc(x.name)}${histSmall(x.name)}</span><span class=muted>${x.sets.length}/${target(x)}</span></button>${x.sets.length?`<div class=sets>${x.sets.map((s,j)=>`<button class=chip data-a=delSet data-i=${i} data-j=${j} aria-label="Видалити підхід ${j+1}">${esc(fmtSet(s))} ✕</button>`).join('')}</div>`:''}</li>`).join('')}</ol>
 <div class=row><input data-b=newEx placeholder="Нова вправа" value="${esc(S.newEx)}" aria-label="Назва нової вправи"><button class=ghost data-a=addEx>Додати</button></div>
 <p class=muted>Відпочинок ${S.settings.restSet} с між підходами і ${S.settings.restEx} с між вправами. Змінити можна в налаштуваннях.</p></section>`}

function vDraft(){const D=S.draft,V=vocab();
 return `<section class=card><h2>${D.id?'Змінити план':'Новий план'}</h2><div id=detop>${errTop(draftErrs())}</div>
 <label>Назва<input data-b=draft.name value="${esc(D.name)}" placeholder="Напр. Груди і трицепс"></label>
 ${D.ex.map((x,i)=>{const eh=String(x.name||'').trim()?errHtml(x,i,V):'';return `<div class="dx${eh?' bad':''}"><input data-b="draft.ex.${i}.name" value="${esc(x.name)}" placeholder="Назва вправи" aria-label="Вправа ${i+1}"><div id=de${i}>${eh}</div><div class=g3><label>Підходи<input inputmode=numeric data-b="draft.ex.${i}.sets" value="${esc(x.sets)}" placeholder="${S.settings.sets}"></label><label>Повтори<input data-b="draft.ex.${i}.reps" value="${esc(x.reps)}"></label><label>Вага, кг<input inputmode=decimal data-b="draft.ex.${i}.weight" value="${esc(x.weight)}"></label></div><label>Нотатка<input data-b="draft.ex.${i}.note" value="${esc(x.note)}" placeholder="Темп, на кожну руку…"></label>
 <label>Посилання на вправу<input type=url inputmode=url autocapitalize=off autocorrect=off data-b="draft.ex.${i}.url" value="${esc(x.url||'')}" placeholder="YouTube, Instagram, TikTok…"></label>

 <div class=row>${animId(x.name)?`<button class=ghost data-a=anim data-i="${animId(x.name)}">▶ Схема</button>`:''}${x.vbusy?'<span class="muted pulse">Зберігаю відео…</span>':x.vid?`<button class=ghost data-a=vPlay data-i="${esc(x.vid)}" data-j="${esc(x.name)}">▶ Відео${x.vsize?' · '+mb(x.vsize):''}</button><button class=link data-a=vDel data-i=${i}>Прибрати відео</button>`:`<label class="ghost file">+ Відео з телефону<input type=file accept="video/*" data-f=vid data-i=${i}></label>`}</div>
 <button class=link data-a=dDel data-i=${i}>Прибрати вправу</button></div>`}).join('')}
 <div class=row><button class=ghost data-a=dAdd>+ Вправа</button></div>
 <p class=muted>Відео з Фото чи Файлів зберігається тільки в додатку на цьому телефоні й працює без інтернету. Кілька коротких роликів — нормально, багато довгих займуть місце. У копію даних відео не входять, лише посилання.</p>
 <div class=row><button class="btn big" data-a=dStart>Почати тренування</button></div>
 <div class=row><button class=ghost data-a=dSave>Зберегти план</button><button class=ghost data-a=dCancel>Скасувати</button></div></section>`}

/* ---------- views: stats ---------- */
function vStats(){
 const ws=S.workouts;
 if(!ws.length)return `<section class=hero><h1>Графіки</h1><p class=sub>Заверши перше тренування, і тут з’явиться ріст ваги по кожній вправі.</p></section>${vKcalWeek()}`;
 const names=exNames();
 if(!names.some(n=>key(n)===key(S.statEx)))S.statEx=names[0]||'';
 const pts=series(S.statEx),f=pts[0],l=pts[pts.length-1],diff=f&&l?r1(l.y-f.y):0;
 const d30=ws.filter(w=>w.start>Date.now()-30*864e5).length;
 const md=ws.filter(w=>w.mood).slice(0,10);const avg=md.length?r1(md.reduce((a,w)=>a+w.mood,0)/md.length):'—';
 const pw=ws.filter(w=>(w.pains||[]).length||(w.hurt||[]).length);
 return `<section class=hero><h1>${esc(S.statEx||'Вправи')}${l?': '+r1(l.y)+' кг':''}</h1>
 <p class=sub>${pts.length>1?`${diff>=0?'+':''}${diff} кг з ${esc(fdt(f.t))} · ${pts.length} тренувань`:'Потрібно хоча б два тренування з цією вправою, щоб побачити ріст'}</p>
 ${names.length?`<label style="color:#2a1a00">Вправа<select data-b=statEx>${names.map(n=>`<option ${key(n)===key(S.statEx)?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`:''}
 <svg id=ch class=chart role=img aria-label="Графік робочої ваги"></svg>
 <p class=muted>Точка — найбільша вага за тренування.</p></section>
 <section class=kpis><div><b>${d30}</b><span>тренувань за 30 днів</span></div><div><b>${avg}</b><span>середній настрій з 5</span></div><div><b>${pw.length}</b><span>тренувань, де боліло</span></div></section>
 ${pts.length?`<section><h2>${esc(S.statEx)} по днях</h2><table><thead><tr><th>Дата</th><th>Кращий підхід</th><th>Обсяг</th></tr></thead><tbody>${pts.slice().reverse().slice(0,10).map(p=>`<tr><td>${esc(fdt(p.t))}</td><td>${esc(fmtSet(p.best))}</td><td>${Math.round(p.v)} кг</td></tr>`).join('')}</tbody></table></section>`:''}
 ${vKcalWeek()}
 <section><h2>Коли боліло</h2>${pw.length?pw.slice(0,12).map(w=>{const parts=[...new Set([...(w.hurt||[]),...(w.pains||[]).map(p=>p.part)])];const exs=[...new Set((w.pains||[]).map(p=>p.ex).filter(Boolean))];return `<p><b>${esc(fdt(w.start))}</b> · ${esc(parts.join(', '))}${exs.length?`<br><span class=muted>на вправах: ${esc(exs.join(', '))}</span>`:''}</p>`}).join(''):'<p class=muted>Жодного разу. Так тримати.</p>'}</section>`}

function vKcalWeek(){const G=S.settings.goals;const rows=[];for(let i=6;i>=0;i--){const d=addDays(today(),-i);const T=tot(S.food.filter(f=>f.date===d));rows.push({d,T})}
 if(!rows.some(r=>r.T.kcal))return '';
 return `<section><h2>КБЖУ за тиждень</h2><table><thead><tr><th>День</th><th>Ккал</th><th>Б</th><th>Ж</th><th>В</th></tr></thead><tbody>${rows.reverse().map(r=>`<tr><td>${esc(fdate(r.d))}</td><td>${Math.round(r.T.kcal)}<span class=muted> / ${G.kcal}</span></td><td>${Math.round(r.T.p)}</td><td>${Math.round(r.T.f)}</td><td>${Math.round(r.T.c)}</td></tr>`).join('')}</tbody></table></section>`}

function drawChart(){const svg=$('#ch');if(!svg)return;const pts=series(S.statEx);const W=svg.clientWidth||320,H=220,L=40,R=18,T=18,B=28;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 if(!pts.length){svg.innerHTML='';return}
 const ys=pts.map(p=>p.y);let lo=Math.min(...ys),hi=Math.max(...ys);if(hi===lo){lo-=5;hi+=5}const pd=(hi-lo)*.15;lo=Math.max(0,lo-pd);hi+=pd;
 const X=i=>pts.length===1?(L+W-R)/2:L+(W-L-R)*i/(pts.length-1),Y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
 const grid=[lo,(lo+hi)/2,hi].map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" class=gl /><text x="${L-6}" y="${Y(v)+4}" text-anchor=end class=ax>${Math.round(v)}</text>`).join('');
 const line=pts.map((p,i)=>X(i)+','+Y(p.y)).join(' ');
 const dots=pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p.y)}" r="${pts.length>30?2.5:4}" class=dt />`).join('');
 const idx=pts.length>1?[0,pts.length-1]:[0];
 const xl=idx.map(i=>`<text x="${X(i)}" y="${H-8}" text-anchor="${pts.length===1?'middle':i===0?'start':'end'}" class=ax>${esc(fdt(pts[i].t))}</text>`).join('');
 svg.innerHTML=grid+`<polyline points="${line}" class=pl />`+dots+xl}

/* ---------- food search, barcode, photo ---------- */
const SRC={label:'з етикетки',barcode:'за штрих-кодом',off:'Open Food Facts',bguess:'штрих-код, оцінка',estimate:'оцінка по фото',text:'оцінка',base:'з бази',own:'як минулого разу',manual:'вручну'};
const nrm=s=>key(s).replace(/[’'`ʼ]/g,'').replace(/ё/g,'е');
function foodFind(q,lim){q=nrm(q);if(q.length<2)return [];const w=q.split(' '),st=w.map(x=>x.length>=4?x.slice(0,-1):x);
 const rate=n=>{const t=nrm(n);let s=0;w.forEach((x,i)=>{s+=t.includes(x)?2:t.includes(st[i])?1:0});if(!t.includes(st[0]))return -1;
  return s*10-(t.startsWith(w[0])?0:t.startsWith(st[0])?1:t.split(' ').some(p=>p.startsWith(st[0]))?2:3)};
 const own=products().map(f=>({name:f.name,kcal:f.kcal,p:f.p,f:f.f,c:f.c,src:'own',bc:f.bc||'',r:rate(f.name)+5})).filter(x=>x.r>=5);
 const seen=new Set(own.map(x=>nrm(x.name)));
 const base=(window.FOOD_BASE||[]).filter(r=>!seen.has(nrm(r[0]))).map(r=>({name:r[0],kcal:r[1],p:r[2],f:r[3],c:r[4],src:'base',r:rate(r[0])})).filter(x=>x.r>=0);
 return own.concat(base).sort((a,b)=>b.r-a.r||a.name.length-b.name.length).slice(0,lim||12).map(x=>{delete x.r;return x})}
const resBtn=(x,a,i,j)=>`<button class=res data-a=${a} data-i="${i}"${j!=null?' data-j="'+j+'"':''}><b>${esc(x.name)}</b><span class=muted>${Math.round(num(x.kcal))} ккал · Б ${r1(num(x.p))} · Ж ${r1(num(x.f))} · В ${r1(num(x.c))} на 100 г${x.src==='own'?' · твій':''}</span></button>`;
const keepPrev=()=>(S.scan&&!S.scan.busy&&!S.scan.editId&&S.scan.items)||[];
function shrink(file,m){return new Promise((res,rej)=>{const url=URL.createObjectURL(file);const img=new Image();img.onload=()=>{const s=Math.min(1,m/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*s);c.height=Math.round(img.naturalHeight*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);c.toBlob(b=>b?res(b):rej(new Error('img')),'image/jpeg',.85)};img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('img'))};img.src=url})}
const b64=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=()=>rej(new Error('img'));r.readAsDataURL(blob)});

/* Open Food Facts */
const offName=P=>{const nm=String(P.product_name_uk||P.product_name||P.product_name_en||'').trim(),b=String(P.brands||'').split(',')[0].trim();return ((nm||'Продукт')+(b&&!key(nm).includes(key(b))?' · '+b:'')).slice(0,80)};
async function offLookup(code){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),10000);let r;
 try{r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields=product_name,product_name_uk,product_name_en,brands,nutriments',{signal:ctl.signal})}
 catch(e){throw new Error(navigator.onLine===false?'offline':'net')}finally{clearTimeout(tm)}
 if(r.status===404)return null;if(!r.ok)throw new Error('net');
 const d=await r.json();const P=d&&d.product;if(!P||d.status===0)return null;
 const n=P.nutriments||{};let kcal=num(n['energy-kcal_100g']);if(!kcal&&n['energy_100g'])kcal=num(n['energy_100g'])/4.184;
 const p=num(n.proteins_100g),f=num(n.fat_100g),c=num(n.carbohydrates_100g);
 if(!kcal&&!p&&!f&&!c)return{name:offName(P),kcal:'',p:'',f:'',c:'',empty:1};
 return{name:offName(P),kcal:r1(kcal),p:r1(p),f:r1(f),c:r1(c)}}
async function findBarcode(code){code=String(code||'').replace(/\D/g,'');if(code.length<6){toast('Це не схоже на штрих-код');return}
 const own=S.food.find(f=>f.bc===code);
 if(own){pushScan({name:own.name,kcal:own.kcal,p:own.p,f:own.f,c:own.c,g:'',src:'own',bc:code});return}
 const prev=keepPrev();S.scan={busy:'Шукаю штрих-код '+code+'…',items:[]};render(true);
 let x=null,err='';try{x=await offLookup(code)}catch(e){err=e.message}
 if(x&&!x.empty)S.scan={items:[...prev,{name:x.name,kcal:x.kcal,p:x.p,f:x.f,c:x.c,g:'',src:'off',bc:code,focus:1}],msg:'Знайшов у Open Food Facts. Перевір цифри і впиши грами.'};
 else{const tail=' Наступного разу за цим штрих-кодом підставлю сам.';
  S.scan={items:[...prev,{name:x?x.name:'',kcal:'',p:'',f:'',c:'',g:'',src:'manual',bc:code}],
  msg:x?'Назву знайшов, а КБЖУ в базі немає. '+(gkey()?'Сфотографуй етикетку з КБЖУ або впиши цифри.':'Впиши цифри з етикетки.')+tail
   :err==='offline'?'Немає інтернету, не можу перевірити штрих-код '+code+'. Впиши вручну.'+tail
   :err?'Сервіс штрих-кодів не відповів. Спробуй ще раз або впиши вручну.'
   :'Штрих-код '+code+' не знайшов. '+(gkey()?'Сфотографуй етикетку з КБЖУ або впиши цифри.':'Впиши цифри з етикетки.')+tail}}
 render(true)}

/* barcode scanner (ZXing) */
let zx=null,zxLoad=null,camEl=null;
function loadZX(){if(window.ZXing)return Promise.resolve();if(zxLoad)return zxLoad;zxLoad=new Promise((res,rej)=>{const s=document.createElement('script');s.src='zxing.min.js';s.onload=()=>res();s.onerror=()=>{zxLoad=null;rej(new Error('zx'))};document.head.appendChild(s)});return zxLoad}
function mkReader(){const Z=window.ZXing,h=new Map();h.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E,Z.BarcodeFormat.CODE_128]);h.set(Z.DecodeHintType.TRY_HARDER,true);return new Z.BrowserMultiFormatReader(h,250)}
function bcMsg(m){if(S.sheet&&S.sheet.k==='bc')S.sheet.msg=m;const e=$('#bcs');if(e)e.textContent=m}
function bcFound(code){stopCam();if(S.menuBack){const mb=S.menuBack;S.menuBack=null;S.sheet=mb;render(true);(mb.k==='shelfItem'?shelfBarcode:menuBarcode)(code);return}S.sheet=null;render(true);findBarcode(code)}
async function menuBarcode(code){code=String(code||'').replace(/\D/g,'');const sh=S.sheet;if(!sh||sh.k!=='menu')return;if(code.length<6){toast('Це не схоже на штрих-код');return}
 const put_=x=>{const it={name:x.name||'',g:'',kcal:x.kcal??'',p:x.p??'',f:x.f??'',c:x.c??''};const e=sh.items.findIndex(z=>!String(z.name||'').trim()&&!num(z.kcal));if(e>=0)sh.items[e]=it;else sh.items.push(it);sh.msg=x.msg||'';render(true)};
 const own=S.food.find(f=>f.bc===code);if(own){put_({...own,msg:'Знайшов у твоїх продуктах. Впиши грами.'});return}
 sh.msg='Шукаю штрих-код '+code+'…';render(true);let x=null;try{x=await offLookup(code)}catch(e){}
 if(S.sheet!==sh)return;
 if(x&&!x.empty)put_({...x,msg:'Знайшов. Перевір цифри і впиши грами.'});else put_({name:x?x.name:'',msg:x?'Назву знайшов, КБЖУ впиши з етикетки.':'Штрих-код '+code+' не знайшов. Впиши вручну.'})}
async function startCam(){const v=$('#bcv');if(!v||v===camEl)return;stopCam();camEl=v;
 if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){bcMsg('Камера тут недоступна. Сфотографуй штрих-код або впиши цифри.');return}
 try{await loadZX();if(camEl!==v)return;zx=zx||mkReader();
  await zx.decodeFromConstraints({video:{facingMode:{ideal:'environment'}}},v,res=>{if(res&&camEl===v&&S.sheet&&S.sheet.k==='bc')bcFound(res.getText())})}
 catch(e){if(camEl===v)bcMsg(e&&e.name==='NotAllowedError'?'Немає доступу до камери. Дозволь камеру для Safari в Параметрах iPhone або сфотографуй штрих-код.':'Камера не запустилась. Сфотографуй штрих-код або впиши цифри.')}}
function stopCam(){camEl=null;try{zx&&zx.reset()}catch(e){}}
async function bcPhoto(file){if(!file)return;bcMsg('Читаю штрих-код з фото…');
 try{await loadZX();const blob=await shrink(file,1600);const u=URL.createObjectURL(blob);let code='';
  try{const r=await mkReader().decodeFromImageUrl(u);code=r.getText()}catch(e){}finally{URL.revokeObjectURL(u)}
  if(!code){bcMsg('Не розгледів штрих-код. Сфотографуй ближче і рівно або впиши цифри.');return}
  bcFound(code)}
 catch(e){bcMsg('Не вдалося прочитати фото. Впиши цифри.')}}

/* Gemini */
const gkey=()=>String(LS.get('gkey','')||'').trim();
const GM=['gemini-flash-latest','gemini-3.8-flash','gemini-3.5-flash-lite'];
const PHOTO_PROMPT='На фото — їжа, етикетка продукту або штрих-код. Відповідай тільки JSON: {"items":[{"name":"назва українською, з брендом якщо видно","kcal":0,"p":0,"f":0,"c":0,"source":"label","barcode":"","grams":null}]}. kcal, p (білки), f (жири), c (вуглеводи) — завжди на 100 г продукту. Правила: якщо видно таблицю харчової цінності — візьми цифри з неї, перерахувавши на 100 г, source "label"; якщо на упаковці вказана вага — запиши її в grams. Якщо видно штрих-код, а таблиці немає — запиши всі цифри штрих-коду в barcode, назву й бренд, якщо їх видно, а значення дай за своїми знаннями про такий продукт, source "barcode". Якщо це страва або кілька продуктів (наприклад, сир і авокадо на тарілці) — кожен продукт окремим пунктом з типовими значеннями на 100 г, source "estimate", а в grams — приблизну вагу цього продукту на фото. Якщо їжі немає — порожній items.';
const TEXT_PROMPT='Людина пише, що з\'їла. Розбери кожен продукт окремо. Відповідай тільки JSON: {"items":[{"name":"назва українською","kcal":0,"p":0,"f":0,"c":0,"grams":150}]} — kcal, p (білки), f (жири), c (вуглеводи) на 100 г, типові значення; якщо вказано жирність чи бренд — врахуй. grams — скільки людина з\'їла; штуки чи ложки переведи в грами приблизно; якщо не вказано — null. Текст: ';
async function gemini(prompt,blob){const k=gkey();if(!k)throw new Error('nokey');
 const parts=[{text:prompt}];if(blob)parts.push({inline_data:{mime_type:'image/jpeg',data:await b64(blob)}});
 const body=JSON.stringify({contents:[{role:'user',parts}],generationConfig:{responseMimeType:'application/json',temperature:0.2}});
 let last='model';
 for(const m of GM){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),60000);let r;
  try{r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k},body,signal:ctl.signal})}
  catch(e){throw new Error(e&&e.name==='AbortError'?'timeout':navigator.onLine===false?'offline':'net')}finally{clearTimeout(tm)}
  if(r.ok){let d=null;try{d=await r.json()}catch(e){}
   const t=(((((d&&d.candidates)||[])[0]||{}).content||{}).parts||[]).map(p=>p.text||'').join('').trim();
   if(!t){last=d&&d.promptFeedback&&d.promptFeedback.blockReason?'blocked':'empty';continue}
   try{return JSON.parse(t.replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,''))}catch(e){last='parse';continue}}
  let msg='';try{msg=JSON.stringify(await r.json())}catch(e){}
  if(r.status===401||r.status===403||/API_KEY_INVALID|API key not valid|API key expired/i.test(msg))throw new Error('key');
  last=r.status===429?'limit':r.status>=500?'busy':'model'}
 throw new Error(last)}
function gErr(e){const m=e&&e.message;return({nokey:'Встав ключ Gemini в Налаштуваннях.',key:'Ключ Gemini не підходить. Перевір, що скопіював повністю, або створи новий.',limit:'Ліміт Gemini на зараз вичерпано. Спробуй за хвилину або знайди продукт у пошуку.',offline:'Немає інтернету. Знайди продукт у пошуку або введи вручну.',net:'Не вдалося з’єднатися з Gemini. Спробуй ще раз.',timeout:'Gemini довго не відповідає. Спробуй ще раз.',busy:'Gemini зараз перевантажений. Спробуй ще раз.',blocked:'Gemini не став розбирати це фото.',parse:'Не зміг розібрати відповідь. Спробуй ще раз.',empty:'Порожня відповідь. Спробуй ще раз.',model:'Не знайшов робочу модель Gemini. Напиши мені, оновлю додаток.',img:'Не вдалося відкрити фото.'})[m]||'Не вийшло. Спробуй ще раз або введи вручну.'}
function normItems(a,def){return (Array.isArray(a)?a:[]).slice(0,12).map(x=>({name:String((x&&x.name)||'').slice(0,80),kcal:r1(num(x&&x.kcal)),p:r1(num(x&&x.p)),f:r1(num(x&&x.f)),c:r1(num(x&&x.c)),src:def||(['label','barcode','estimate'].includes(x&&x.source)?x.source:'estimate'),bc:String((x&&x.barcode)||'').replace(/\D/g,'').slice(0,14),guess:Math.round(num(x&&x.grams))||'',g:''})).filter(x=>x.name)}
async function photo(file){if(!file)return;const prev=keepPrev();S.scan={busy:'Дивлюсь на фото…',items:[]};render(true);
 try{const blob=await shrink(file,1280);const r=await gemini(PHOTO_PROMPT,blob);const items=normItems(r&&r.items);
  for(const x of items.filter(x=>x.src==='barcode'&&x.bc)){S.scan.busy='Шукаю штрих-код '+x.bc+'…';render(true);let o=null;try{o=await offLookup(x.bc)}catch(e){}
   if(o&&!o.empty){Object.assign(x,{kcal:o.kcal,p:o.p,f:o.f,c:o.c,src:'off'});if(o.name!=='Продукт')x.name=o.name}else x.src='bguess'}
  items.forEach(x=>{x.g=x.guess||''});
  S.scan={items:[...prev,...items],msg:items.length?(items.some(x=>x.guess)?'Перевір. Грами — оцінка з фото, виправ, якщо інакше.':'Перевір цифри і впиши, скільки грамів з’їв.'):'Не бачу їжі на фото. Спробуй ще раз або знайди в пошуку.'}}
 catch(e){S.scan={items:prev,msg:gErr(e)}}
 render(true)}
async function ftGo(){const t=String(S.ft||'').trim();if(!t){toast('Напиши, що з’їв');return}const prev=keepPrev();S.scan={busy:'Рахую…',items:[]};render(true);
 try{const r=await gemini(TEXT_PROMPT+JSON.stringify(t));const it=normItems(r&&r.items,'text');it.forEach(x=>{x.g=x.guess||''});
  S.scan={items:[...prev,...it],msg:it.length?'Перевір і натисни «Додати».':'Не зрозумів, що це за їжа.'};if(it.length)S.ft=''}
 catch(e){S.scan={items:prev,msg:gErr(e)}}
 render(true)}

/* ---------- views: food ---------- */
function products(){const seen=new Set(),out=[];for(const f of S.food){const k=key(f.name);if(!seen.has(k)){seen.add(k);out.push(f)}}return out}
function prodChips(){const q=nrm(S.fq);
 if(q.length<2){const all=products().slice(0,16);return all.length?`<div class=chips>${all.map(f=>`<button class=chip data-a=recent data-i="${esc(f.id)}">${esc(f.name)}</button>`).join('')}</div>`:''}
 S.res=foodFind(S.fq,15);return S.res.length?S.res.map((x,j)=>resBtn(x,'pick',j)).join(''):'<p class=muted>Не знайшов. Натисни «+ Новий продукт» і впиши вручну.</p>'}
function mealGroups(items){const known=MEALS.map(m=>m[0]);return [...MEALS,['','Інше']].map(([k,l])=>{const it=items.filter(x=>k?x.meal===k:!known.includes(x.meal));if(!it.length)return '';const T=tot(it);return `<h3>${l} <span class=muted>· ${Math.round(T.kcal)} ккал</span> <button class=link data-a=mFrom data-i="${k}">Зберегти як меню</button></h3>`+it.map(fRow).join('')}).join('')}
function vFood(){
 const items=S.food.filter(f=>f.date===S.day),T=tot(items),G=S.settings.goals,isT=S.day===today();
 const bar=(l,v,g)=>`<div class=mb><span>${l}</span><div class=bt><i style="width:${Math.min(100,g?v/g*100:0)}%"></i></div><span>${Math.round(v)} / ${g} г</span></div>`;
 const gk=!!gkey();
 return `<section class=hero>
 <div class=dn><button class=ghost data-a=day data-i=-1 aria-label="Попередній день">‹</button><b>${isT?'Сьогодні':esc(fdate(S.day))}</b><button class=ghost data-a=day data-i=1 ${isT?'disabled':''} aria-label="Наступний день">›</button></div>
 <div class=kc><b>${Math.round(T.kcal)}</b><span>ккал з ${G.kcal} · лишилось ${Math.max(0,Math.round(G.kcal-T.kcal))}</span></div>
 ${bar('Білки',T.p,G.p)}${bar('Жири',T.f,G.f)}${bar('Вуглеводи',T.c,G.c)}
 </section>
 <section class=card><h2>Додати їжу</h2>
 <div class=chips>${MEALS.map(([k,l])=>`<button class="chip ${S.meal===k?'on':''}" data-a=meal data-i=${k}>${l}</button>`).join('')}</div>
 <input data-b=fq type=search placeholder="Пошук: яйце, гречка, курка…" value="${esc(S.fq)}" aria-label="Пошук продукту" autocomplete=off><div id=pl>${prodChips()}</div>
 <div class=row><button class=btn data-a=bc>Штрих-код</button>${gk?`<label class="btn file">Фото їжі<input type=file accept="image/*" capture=environment data-f=photo></label>`:''}</div>
 ${gk?`<div class=row><label class="ghost file">Фото з галереї<input type=file accept="image/*" data-f=photo></label></div><div class=row><input data-b=ft placeholder="Або напиши: 150 г сиру 5%, пів авокадо" value="${esc(S.ft)}" aria-label="Що з’їв"><button class=ghost data-a=ftGo>Розпізнати</button></div>`:`<p class=muted><button class=link data-a=settings style="padding:0;text-align:left">Щоб розпізнавати фото тарілки й етикетки, встав ключ Gemini в Налаштуваннях →</button></p>`}
 ${vScan()}
 ${vMenus()}
 <div class=row><button class=ghost data-a=manual>+ Новий продукт</button>${items.length||!isT?'':`<button class=ghost data-a=copyY>Як учора</button>`}</div>
 </section>
 <section><h2>${isT?'З’їдено сьогодні':'З’їдено '+esc(fdate(S.day))}</h2>${items.length?mealGroups(items):'<p class=muted>Поки нічого.</p>'}</section>`}

function mLabel(k){return (MEALS.find(m=>m[0]===k)||['','Інше'])[1]}
function mName(m){return m.name||(m.items||[]).map(x=>x.name).join(', ')||'Без назви'}
function vMenus(){return `<div class=menus><h3>Шведський стіл</h3>${MEALS.map(([k,l])=>{const n=S.menus.filter(m=>m.meal===k).length;return `<button class=mrow data-a=mOpen data-i=${k}><b>${l}</b><span class=muted>${n?'улюблених: '+n:'збери тарілку'}</span><span class=chev>›</span></button>`}).join('')}</div>`}
function amt(x){const pc=num(x.pc),n=num(x.pcs);return pc>0&&n>0?`${r1(n)} шт`:`${r1(num(x.g))} г`}
function openPlate(meal,sel){S.sheet={k:'plate',meal,sel:sel||{},name:''};render(true)}
function plItems(sh){return S.shelf.filter(x=>sh.sel[x.id]!==undefined).map(x=>{const v=num(sh.sel[x.id]),pc=num(x.pc);return pc>0?{name:x.name,g:r1(v*pc),pc,pcs:v,kcal:x.kcal,p:x.p,f:x.f,c:x.c}:{name:x.name,g:v,kcal:x.kcal,p:x.p,f:x.f,c:x.c}}).filter(x=>x.g>0)}
function shDef(x){return num(x.pc)>0?(num(x.n)||1):x.g}
function plSum(sh){const it=plItems(sh);if(!it.length)return '<span class=muted>Тапни продукти, які береш.</span>';const T=tot(it);return `<b>${Math.round(T.kcal)} ккал</b> <span class=muted>· Б ${r1(T.p)} · Ж ${r1(T.f)} · В ${r1(T.c)} · ${it.length} прод.</span>`}
function shItem(x,sh){const on=sh.sel[x.id]!==undefined;return `<div class="shi${on?' on':''}" id="shi-${esc(x.id)}"><button class=shb data-a=pTog data-i="${esc(x.id)}"><span class=ck></span><span class=shn><b>${esc(x.name)}</b><span class=muted>${num(x.pc)>0?`1 шт = ${r1(num(x.pc))} г · ${Math.round(num(x.kcal)*num(x.pc)/100)} ккал`:`${Math.round(num(x.kcal))} ккал на 100 г`}</span></span></button><label class=shg><input inputmode=decimal data-b="sheet.sel.${esc(x.id)}" value="${esc(on?sh.sel[x.id]:shDef(x))}" aria-label="${num(x.pc)>0?'Штук':'Грами'} ${esc(x.name)}">${num(x.pc)>0?'шт':'г'}</label><button class="link she" data-a=shEdit data-i="${esc(x.id)}" aria-label="Змінити ${esc(x.name)}">✎</button></div>`}
function vPlate(sh){const M=S.menus.filter(m=>m.meal===sh.meal),L=mLabel(sh.meal);
 return `<h2>${esc(L)}</h2>
 ${M.length?`<h3>Улюблені тарілки</h3>${M.map(m=>{const T=tot(m.items||[]);return `<div class=mr><button class=mi data-a=mEdit data-i="${esc(m.id)}"><b>${esc(mName(m))}</b><span class=muted>${(m.items||[]).map(x=>esc(x.name)+' '+amt(x)).join(' · ')}</span><span class=muted>${Math.round(T.kcal)} ккал · Б ${r1(T.p)} · Ж ${r1(T.f)} · В ${r1(T.c)}</span></button><button class=btn data-a=mAdd data-i="${esc(m.id)}">Додати</button></div>`}).join('')}`:''}
 <h3>Збери тарілку</h3><p class=muted>Тапни, що береш. Грами звичні, можна змінити. Крупи на суху вагу.</p>
 ${SHELVES.map(([k,l])=>{const it=S.shelf.filter(x=>x.cat===k);return it.length?`<h4 class=shh>${l}</h4><div class=shelf>${it.map(x=>shItem(x,sh)).join('')}</div>`:''}).join('')}
 <div class=row><button class=ghost data-a=shNew>+ Продукт на полицю</button></div>
 <div class=plsum id=plsum>${plSum(sh)}</div>
 <div class=row><button class="btn big" data-a=pAdd>Додати в ${esc(L.toLowerCase())}</button></div>
 <label>Назва улюбленої (необов'язково)<input data-b=sheet.name value="${esc(sh.name||'')}" placeholder="Напр. Шаурма"></label>
 <div class=row><button class=ghost data-a=pFav>Зберегти як улюблену</button><button class=ghost data-a=close>Закрити</button></div>`}
function vShelfItem(sh){return `<h2>${sh.id?'Змінити продукт':'Новий продукт'}</h2>
 <label>Назва<input data-b=sheet.name value="${esc(sh.name)}" placeholder="Напр. Сирники"></label>
 <p class=muted>Полиця:</p><div class=chips>${SHELVES.map(([k,l])=>`<button class="chip ${sh.cat===k?'on':''}" data-a=shCat data-i=${k}>${l}</button>`).join('')}</div>
 <p class=muted>Рахувати:</p><div class=chips><button class="chip ${sh.unit!=='pc'?'on':''}" data-a=shUnit data-i=g>Грами</button><button class="chip ${sh.unit==='pc'?'on':''}" data-a=shUnit data-i=pc>Штуки</button></div>
 ${sh.unit==='pc'?`<div class=g2><label>Вага 1 шт, г<input inputmode=decimal data-b=sheet.pc value="${esc(sh.pc)}" placeholder="50"></label><label>Звично, шт<input inputmode=decimal data-b=sheet.n value="${esc(sh.n)}" placeholder="3"></label></div>`:`<label>Звична порція, г<input inputmode=decimal data-b=sheet.g value="${esc(sh.g)}"></label>`}
 <div class=g4>${['kcal','p','f','c'].map(q=>`<label>${LBL[q]}<input inputmode=decimal data-b="sheet.${q}" value="${esc(sh[q])}"></label>`).join('')}</div>
 <p class=muted>КБЖУ на 100 г. Крупи і макарони на суху вагу.</p>${sh.msg?`<p class=muted>${esc(sh.msg)}</p>`:''}
 <div class=row><button class=ghost data-a=shBc>Штрих-код</button></div>
 <div class=row><button class="btn big" data-a=shSave>Зберегти</button></div>
 <div class=row><button class=ghost data-a=shBack>Назад</button>${sh.id?confirmBtn('shRm',sh.id,'Прибрати з полиці'):''}</div>`}
async function shelfBarcode(code){code=String(code||'').replace(/\D/g,'');const sh=S.sheet;if(!sh||sh.k!=='shelfItem')return;if(code.length<6){toast('Це не схоже на штрих-код');return}
 const fill=(x,msg)=>{['kcal','p','f','c'].forEach(q=>{if(x[q]!=null&&x[q]!=='')sh[q]=r1(num(x[q]))});if(x.name&&!String(sh.name||'').trim())sh.name=x.name;sh.bc=code;sh.msg=msg;render(true)};
 const own=S.shelf.find(f=>f.bc===code)||S.food.find(f=>f.bc===code);if(own){fill(own,'Знайшов у твоїх продуктах.');return}
 sh.msg='Шукаю штрих-код '+code+'…';render(true);let x=null;try{x=await offLookup(code)}catch(e){}
 if(S.sheet!==sh)return;
 if(x&&!x.empty)fill(x,'Знайшов. Перевір цифри і впиши звичну порцію.');else if(x&&x.name)fill({name:x.name},'Назву знайшов, КБЖУ впиши з етикетки.');else{sh.msg='Штрих-код '+code+' не знайшов. Впиши з етикетки.';render(true)}}
function vMenuList(sh){const M=S.menus.filter(m=>m.meal===sh.meal);return `<h2>${esc(mLabel(sh.meal))}</h2><p class=muted>Обери, що з'їв. Додам у ${esc(fdate(S.day))===esc(fdate(today()))?'сьогодні':esc(fdate(S.day))}.</p>
 ${M.map(m=>{const T=tot(m.items||[]);return `<div class=mr><button class=mi data-a=mEdit data-i="${esc(m.id)}"><b>${esc(mName(m))}</b><span class=muted>${m.items.map(x=>esc(x.name)+' '+amt(x)).join(' · ')}</span><span class=muted>${Math.round(T.kcal)} ккал · Б ${r1(T.p)} · Ж ${r1(T.f)} · В ${r1(T.c)}</span></button><button class=btn data-a=mAdd data-i="${esc(m.id)}">Додати</button></div>`}).join('')||'<p class=muted>Поки нема варіантів.</p>'}
 <div class=row><button class=ghost data-a=mNew>+ Новий варіант</button></div><p class=muted>Натисни на варіант, щоб змінити склад і грами.</p>
 <div class=row><button class=ghost data-a=close>Закрити</button></div>`}
function mSave(){const sh=S.sheet;sh.items.forEach(x=>{if(num(x.pc)>0)x.g=r1(num(x.pc)*num(x.pcs))});const items=sh.items.filter(x=>String(x.name).trim()&&num(x.g)>0).map(x=>({name:String(x.name).trim(),g:r1(num(x.g)),...(num(x.pc)>0?{pc:r1(num(x.pc)),pcs:r1(num(x.pcs))}:{}),kcal:r1(num(x.kcal)),p:r1(num(x.p)),f:r1(num(x.f)),c:r1(num(x.c))}));
 if(!items.length){toast('Додай хоча б один продукт з грамами');return}const old=sh.id&&S.menus.find(m=>m.id===sh.id);
 put('menus',sh.id||newId(),{name:String(sh.name||'').trim(),meal:sh.meal,items,o:old?old.o:(Math.max(0,...S.menus.map(m=>m.o||0))+1),t:Date.now()});toast('Збережено');openPlate(sh.meal)}
function fRow(x){const k=num(x.g)/100;return `<div class=fr><button data-a=fEdit data-i="${esc(x.id)}"><b>${esc(x.name)}</b><span class=muted>${num(x.pc)>0&&num(x.pcs)>0?esc(r1(num(x.pcs)))+' шт · ':''}${esc(x.g)} г · ${Math.round(num(x.kcal)*k)} ккал · Б ${r1(num(x.p)*k)} · Ж ${r1(num(x.f)*k)} · В ${r1(num(x.c)*k)}</span></button>${confirmBtn('fDel',x.id,'✕')}</div>`}

function vScan(){const sc=S.scan;if(!sc)return '';
 if(sc.busy)return `<div class=si><p class=pulse>${esc(sc.busy)}</p></div>`;
 return `${sc.msg?`<p class=muted>${esc(sc.msg)}</p>`:''}${sc.items.map((x,i)=>`<div class=si><div class=sih><input data-b="scan.items.${i}.name" value="${esc(x.name)}" placeholder="Назва продукту" aria-label="Назва продукту"><button class=link data-a=scDel data-i=${i} aria-label="Прибрати">✕</button></div>
 <div id=ac${i}></div>
 ${x.src&&SRC[x.src]?`<span class=tag>${esc(SRC[x.src])}${x.bc?' · '+esc(x.bc):''}</span>`:''}
 <div class=g4>${['kcal','p','f','c'].map(k=>`<label>${LBL[k]}<input inputmode=decimal data-b="scan.items.${i}.${k}" value="${esc(x[k])}"></label>`).join('')}</div>
 <p class=muted>на 100 г</p>
 <label class=gr>Скільки з’їв, г<input inputmode=decimal data-b="scan.items.${i}.g" value="${esc(x.g)}" placeholder="${x.guess?'на фото ≈ '+esc(x.guess):''}" ${x.focus?'data-focus=1':''}></label></div>`).join('')}
 ${sc.items.length?`<div class=row><button class="btn big" data-a=scAdd>${sc.editId?'Зберегти':'Додати в «'+esc((MEALS.find(m=>m[0]===S.meal)||['',''])[1])+'»'}</button></div><div class=row><button class=ghost data-a=scCancel>Скасувати</button></div>`:''}`}

/* ---------- views: meds ---------- */
function vMeds(){
 if(S.md)return vMedEdit();
 const t=today(),sl=slots(t),done=sl.filter(s=>logOf(s.k)).length;
 const miss=[];for(let i=7;i>=1;i--){const d=addDays(t,-i);for(const s of slots(d))if(!logOf(s.k))miss.push(s)}
 const up=[];for(let i=1;i<=31&&up.length<12;i++){const d=addDays(t,i);for(const s of slots(d))if(s.m.kind!=='daily'&&up.length<12)up.push(s)}
 const hist=new Map();for(const l of S.medlog){if(dayDiff(l.d,t)>14)continue;if(!hist.has(l.d))hist.set(l.d,[]);hist.get(l.d).push(l)}
 const hd=[...hist.keys()].sort().reverse();
 const slot=s=>{const l=logOf(s.k);return `<div class="fr ms${l?' ok':''}"><div class=mi><b>${s.tm?esc(s.tm)+' · ':''}${esc(s.m.name)}</b>${s.m.dose?`<span class=muted>${esc(s.m.dose)}</span>`:''}</div>${l?`<span class=tk>✓ ${esc(ftime(l.t))}</span>${confirmBtn('unTake',l.id,'Скасувати')}`:`<button class=btn data-a=take data-i="${esc(s.k)}">Прийняв</button>`}</div>`};
 return `<section class=hero><h1>Препарати</h1>
 <p class=sub>${sl.length?`Сьогодні: ${done} з ${sl.length} відмічено`:S.meds.length?'Сьогодні нічого не заплановано':'Внеси свій графік: уколи, таблетки, БАДи'}</p>
 ${sl.length?`<div class=slots>${sl.map(slot).join('')}</div>`:''}
 <div class=row><button class=ghost data-a=mdNew>+ Додати в графік</button></div></section>
 ${miss.length?`<section class=card><h2>Не відмічено</h2><p class=muted>За останні 7 днів. Якщо приймав, відміть — час запишеться теперішній.</p>${miss.slice(-10).reverse().map(s=>`<div class="fr ms"><div class=mi><b>${esc(fdate(s.d))}${s.tm?' · '+esc(s.tm):''} · ${esc(s.m.name)}</b>${s.m.dose?`<span class=muted>${esc(s.m.dose)}</span>`:''}</div><button class=ghost data-a=take data-i="${esc(s.k)}">Прийняв</button></div>`).join('')}</section>`:''}
 ${up.length?`<section><h2>Найближчі</h2>${up.map(s=>`<div class="fr ms"><div class=mi><b>${esc(fdate(s.d))} · ${WD[wdOf(s.d)-1]}${s.tm?' · '+esc(s.tm):''}</b><span class=muted>${esc(s.m.name)}${s.m.dose?' · '+esc(s.m.dose):''}</span></div></div>`).join('')}</section>`:''}
 <section><h2>Мій графік</h2>${S.meds.length?S.meds.map(m=>`<div class="fr ms"><button data-a=mdEdit data-i="${esc(m.id)}"><b>${esc(m.name)}${m.off?' <span class=muted>(на паузі)</span>':''}</b><span class=muted>${esc(m.dose?m.dose+' · ':'')}${esc(schedText(m))}</span>${m.note?`<span class=muted>${esc(m.note)}</span>`:''}</button></div>`).join(''):'<p class=muted>Поки порожньо.</p>'}
 <p class=muted>Нагадування ставиш у додатку «Нагадування» на iPhone. Тут тільки графік і відмітки, що прийняв.</p></section>
 <section><h2>Історія</h2>${hd.length?hd.map(d=>`<p><b>${esc(fdate(d))}</b><br><span class=muted>${hist.get(d).sort((a,b)=>a.t-b.t).map(l=>esc(l.name+' о '+ftime(l.t)+(dstr(new Date(l.t))!==l.d?' ('+fdt(l.t)+')':''))).join(' · ')}</span></p>`).join(''):'<p class=muted>Тут будуть відмітки за 2 тижні.</p>'}</section>`}

function vMedEdit(){const M=S.md;
 const kindUI={daily:'',
  month:`<label>Числа місяця через кому<input data-b=md.daysT inputmode=numeric value="${esc(M.daysT)}" placeholder="5, 10, 15"></label>`,
  week:`<div class=chips>${WD.map((w,i)=>`<button class="chip ${(M.wd||[]).includes(i+1)?'on':''}" data-a=mdWd data-i=${i+1}>${w}</button>`).join('')}</div>`,
  every:`<label>Кожні скільки днів<input data-b=md.n inputmode=numeric value="${esc(M.n)}" placeholder="3"></label><p class=muted>Відлік від дати початку.</p>`,
  dates:`<div class=row><input type=date data-b=md.dIn value="${esc(M.dIn)}" aria-label="Дата"><button class=ghost data-a=mdDateAdd>Додати дату</button></div><div class=chips>${(M.dates||[]).map(d=>`<button class="chip on" data-a=mdDateDel data-i="${d}">${esc(fdate(d))} ✕</button>`).join('')||'<span class=muted>Дат ще немає</span>'}</div>`};
 return `<section class=card><h2>${M.id?'Змінити':'Додати в графік'}</h2>
 <label>Назва<input data-b=md.name value="${esc(M.name)}" placeholder="Напр. Вітамін D"></label>
 <label>Що і скільки, як у призначенні<input data-b=md.dose value="${esc(M.dose)}" placeholder="Напр. 1 таб. після їжі"></label>
 <h3>Коли</h3>
 <div class=chips>${KINDS.map(([k,l])=>`<button class="chip ${M.kind===k?'on':''}" data-a=mdKind data-i=${k}>${l}</button>`).join('')}</div>
 ${kindUI[M.kind]||''}
 <label>Час через кому, можна порожньо<input data-b=md.timesT value="${esc(M.timesT)}" placeholder="08:00, 20:00"></label>
 <div class=g2><label>Початок<input type=date data-b=md.start value="${esc(M.start)}"></label><label>Кінець курсу<input type=date data-b=md.end value="${esc(M.end)}"></label></div>
 <label>Нотатка<input data-b=md.note value="${esc(M.note)}" placeholder="Напр. колоти в плече"></label>
 ${M.id?`<div class=chips><button class="chip ${M.off?'on':''}" data-a=mdOff>${M.off?'На паузі':'Поставити на паузу'}</button></div>`:''}
 <div class=row><button class="btn big" data-a=mdSave>Зберегти</button></div>
 <div class=row><button class=ghost data-a=mdCancel>Скасувати</button>${M.id?confirmBtn('mdDel',M.id,'Видалити'):''}</div></section>`}

/* ---------- views: settings ---------- */
function vSheet(){const sh=S.sheet,A=S.active;
 if(sh.k==='menus')return vMenuList(sh);
 if(sh.k==='plate')return vPlate(sh);
 if(sh.k==='shelfItem')return vShelfItem(sh);
 if(sh.k==='menu'){const T=tot(sh.items);return `<h2>${sh.id?'Змінити варіант':'Новий варіант'}</h2><label>Назва (необов'язково)<input data-b=sheet.name value="${esc(sh.name)}" placeholder="Напр. Творог з ягодами"></label>
 <p class=muted>Додавати в прийом:</p><div class=chips>${MEALS.map(([k,l])=>`<button class="chip ${sh.meal===k?'on':''}" data-a=mMeal data-i=${k}>${l}</button>`).join('')}</div>
 ${sh.items.map((x,i)=>{const k=num(x.g)/100;return `<div class=si><div class=sih><input data-b="sheet.items.${i}.name" value="${esc(x.name)}" placeholder="Продукт" aria-label="Продукт"><button class=link data-a=mDel data-i=${i} aria-label="Прибрати">✕</button></div>
 ${num(x.pc)>0?`<label class=gr>Штук (1 шт = ${r1(num(x.pc))} г)<input inputmode=decimal data-b="sheet.items.${i}.pcs" value="${esc(x.pcs)}"></label>`:`<label class=gr>Грами<input inputmode=decimal data-b="sheet.items.${i}.g" value="${esc(x.g)}"></label>`}
 <div class=g4>${['kcal','p','f','c'].map(q=>`<label>${LBL[q]}<input inputmode=decimal data-b="sheet.items.${i}.${q}" value="${esc(x[q])}"></label>`).join('')}</div><p class=muted>на 100 г · разом ${Math.round(num(x.kcal)*k)} ккал</p></div>`}).join('')}
 ${sh.msg?`<p class=muted>${esc(sh.msg)}</p>`:''}<div class=row><button class=ghost data-a=mItem>+ Продукт</button><button class=ghost data-a=mBc>Штрих-код</button></div>
 <p><b>${Math.round(T.kcal)} ккал</b> <span class=muted>· Б ${r1(T.p)} · Ж ${r1(T.f)} · В ${r1(T.c)}</span></p>
 <div class=row><button class="btn big" data-a=mSave>Зберегти</button></div>
 <div class=row><button class=ghost data-a=mBack>Назад</button>${sh.id?confirmBtn('mRm',sh.id,'Видалити'):''}</div>`}
 if(sh.k==='pain'){const cur=A&&A.ex[A.cur];return `<h2>Що болить?</h2>${cur?`<p class=muted>Запишу до вправи «${esc(cur.name)}».</p>`:''}
 <div class=chips>${PARTS.map(p=>`<button class="chip ${sh.part===p?'on':''}" data-a=pPart data-i="${p}">${p}</button>`).join('')}</div>
 <div class=chips>${['Ліве','Праве','Обидва'].map(p=>`<button class="chip ${sh.side===p?'on':''}" data-a=pSide data-i="${p}">${p}</button>`).join('')}</div>
 <label>Коментар<input data-b=sheet.note value="${esc(sh.note)}" placeholder="Напр. тягне при підйомі"></label>
 <div class=row><button class="btn big" data-a=pSave>Записати</button></div><div class=row><button class=ghost data-a=close>Скасувати</button></div>`}
 if(sh.k==='fin')return `<h2>Як пройшло тренування?</h2><div class=moods>${[1,2,3,4,5].map(m=>`<button class="${sh.mood===m?'on':''}" data-a=mood data-i=${m}><b>${m}</b>${MOOD[m]}</button>`).join('')}</div>
 <h3>Щось боліло?</h3><div class=chips><button class="chip ${sh.none?'on':''}" data-a=noHurt>Ні, все добре</button>${PARTS.map(p=>`<button class="chip ${sh.hurt.includes(p)?'on':''}" data-a=hurt data-i="${p}">${p}</button>`).join('')}</div>
 <label>Нотатка<textarea data-b=sheet.note rows=2 placeholder="Як самопочуття, що змінити наступного разу">${esc(sh.note)}</textarea></label>
 <div class=row><button class="btn big" data-a=finSave>Зберегти тренування</button></div>
 <div class=row><button class=ghost data-a=close>Продовжити</button>${S.confirm==='discard'?'<button class=danger data-a=discard>Точно скасувати?</button>':'<button class=ghost data-a=ask data-i=discard>Скасувати без збереження</button>'}</div>`;
 if(sh.k==='anim')return `<h2>${esc(FormaAnim.title(sh.id))}</h2><p class=muted>${esc(FormaAnim.view(sh.id))} · схема крутиться по колу, підказки міняються</p><div class=anim data-anim="${esc(sh.id)}"></div><div class=row><button class=ghost data-a=close>Закрити</button></div>`;
 if(sh.k==='cardio')return `<h2>Кардіо</h2><p class=muted>Буде в звіті тренеру під вправами.</p><label>Що і скільки<input data-b=sheet.v value="${esc(sh.v)}" placeholder="Напр. доріжка 15 хв"></label><div class=row><button class="btn big" data-a=cardioSave>Зберегти</button></div><div class=row><button class=ghost data-a=close>Скасувати</button>${sh.had?'<button class=link data-a=cardioDel>Прибрати кардіо</button>':''}</div>`;
 if(sh.k==='vid')return `<h2>${esc(sh.name||'Відео')}</h2><video class=vplay src="${esc(sh.src)}" controls playsinline autoplay loop></video><div class=row><button class=ghost data-a=close>Закрити</button></div>`;
 if(sh.k==='done'){const w=S.workouts.find(x=>x.id===sh.id);return `<h2>Тренування збережено</h2>${w?`<p class=muted>${esc(w.name||'Без плану')} · ${Math.round(vol(w))} кг загалом</p>`:''}
 <div class=row><button class="btn big" data-a=rep data-i="${esc(sh.id)}">Звіт тренеру</button></div>
 <div class=row><button class=ghost data-a=close>Закрити</button></div>`}
 if(sh.k==='rep'){const w=S.workouts.find(x=>x.id===sh.id);if(!w)return '';return `<h2>Звіт тренеру</h2><img id=repimg class=repimg src="${cardPNG(w,sh.cm,sh.cn)||''}" alt="Звіт"><textarea id=reptxt rows=8 readonly hidden>${esc(report(w,sh.cm,sh.cn))}</textarea>
 <div class=g2><label>+ Кардіо, хв<input inputmode=decimal data-b=sheet.cm value="${esc(sh.cm)}" placeholder="90"></label><label>Примітка<input data-b=sheet.cn value="${esc(sh.cn)}" placeholder="доріжка, вело…"></label></div>
 <p class=muted>Порожні поля — рядка з кардіо в звіті не буде.</p>
 <div class=row><button class="btn big" data-a=repSend data-i="${esc(sh.id)}">Надіслати тренеру</button></div>
 <div class=row><button class=ghost data-a=repTxt data-i="${esc(sh.id)}">Текстом</button><button class=ghost data-a=close>Закрити</button></div>`}
 if(sh.k==='bc')return `<h2>Штрих-код</h2>
 <div class=cam><video id=bcv playsinline muted autoplay></video></div>
 <p class=muted id=bcs>${esc(sh.msg||'Наведи камеру на штрих-код. Перший раз iPhone спитає дозвіл на камеру.')}</p>
 <div class=row><label class="ghost file">Сфотографувати штрих-код<input type=file accept="image/*" capture=environment data-f=bcph></label></div>
 <div class=row><input data-b=sheet.code inputmode=numeric placeholder="Або впиши цифри" value="${esc(sh.code)}" aria-label="Цифри штрих-коду"><button class=ghost data-a=bcGo>Знайти</button></div>
 <div class=row><button class=ghost data-a=close>Закрити</button></div>`;
 if(sh.k==='set'){const v=sh.v,lb=LS.get('lastBackup',0);return `<h2>Налаштування</h2>
 <div class=g3><label>Відпочинок між підходами, с<input inputmode=numeric data-b=sheet.v.restSet value="${esc(v.restSet)}"></label><label>Між вправами, с<input inputmode=numeric data-b=sheet.v.restEx value="${esc(v.restEx)}"></label><label>Підходів, якщо не вказано<input inputmode=numeric data-b=sheet.v.sets value="${esc(v.sets)}"></label></div>
 <h3>Ціль на день</h3><div class=g4>${['kcal','p','f','c'].map(k=>`<label>${LBL[k]}${k==='kcal'?'':', г'}<input inputmode=numeric data-b="sheet.v.goals.${k}" value="${esc(v.goals[k])}"></label>`).join('')}</div>
 <div class=row><button class="btn big" data-a=setSave>Зберегти</button></div>
 <h3>Розпізнавання фото</h3>
 <p class=muted>Працює через Google Gemini. Ключ безкоштовний: відкрий aistudio.google.com/apikey, увійди Google-акаунтом, натисни «Create API key», скопіюй ключ і встав сюди.</p>
 <label>Ключ Gemini<input data-b=sheet.gkey value="${esc(sh.gkey)}" autocomplete=off autocapitalize=off autocorrect=off spellcheck=false placeholder="AIza…"></label>
 <div class=row><button class=ghost data-a=gTest>Зберегти і перевірити</button>${gkey()?'<button class=ghost data-a=gClr>Прибрати ключ</button>':''}</div>
 ${sh.gmsg?`<p class=warn>${esc(sh.gmsg)}</p>`:''}
 <p class=muted>Ключ зберігається тільки на цьому телефоні: його немає ні на GitHub, ні в копії даних. На безкоштовному тарифі Google може використовувати фото й текст, які ти надсилаєш, щоб покращувати свої моделі, і їх можуть переглядати люди. Фотографуй тільки їжу та етикетки.</p>
 <h3>Копія даних</h3>
 <p class=muted>Усе зберігається тільки на цьому телефоні. Раз на тиждень зберігай копію у «Файли» або iCloud. ${lb?'Остання копія: '+esc(fdt(lb))+'.':'Копії ще не було.'}</p>
 <div class=row><button class=ghost data-a=exp>Зберегти копію</button><label class="ghost file">Відновити з файлу<input type=file accept=".json,application/json" data-f=imp></label></div>
 ${S.impMsg?`<p class=warn>${esc(S.impMsg)}</p>`:''}
 <div class=row><button class=ghost data-a=close>Закрити</button></div>`}
 return ''}

/* ---------- render ---------- */
function backupNote(){const has=S.food.length+S.workouts.length+S.meds.length;if(!has)return '';const lb=LS.get('lastBackup',0);if(lb&&Date.now()-lb<7*864e5)return '';return `<p class=warn><button class=link data-a=settings style="padding:0">Давно не було копії даних. Зберегти →</button></p>`}
function render(force){const a=document.activeElement;if(!force&&a&&a.matches&&a.matches('input,textarea,select')){dirty=1;return}dirty=0;draw()}
function draw(){
 const pill=S.active&&S.tab!=='train'?`<button class=pill data-a=tab data-i=train>Тренування йде${S.rest?' · <span id=rt2>'+fmtT(left())+'</span>':''}</button>`:'';
 $('#hd').innerHTML=`<b>Форма</b>${pill}<button class=link data-a=settings>Налаштування</button>`;
 $('main').innerHTML=backupNote()+(S.tab==='train'?vTrain():S.tab==='stats'?vStats():S.tab==='meds'?vMeds():vFood());
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.i===S.tab));
 const sh=$('#sheet');sh.hidden=!S.sheet;const ov=sh.querySelector('video.vplay'),oa=sh.querySelector('[data-anim]');if(!(S.sheet&&((S.sheet.k==='vid'&&ov&&ov.getAttribute('src')===S.sheet.src)||(S.sheet.k==='anim'&&oa&&oa.dataset.anim===S.sheet.id)))){sh.innerHTML=S.sheet?`<div class=panel role=dialog aria-modal=true>${vSheet()}</div>`:'';if(S.sheet&&S.sheet.k==='anim'&&window.FormaAnim)FormaAnim.mount(sh.querySelector('[data-anim]'),S.sheet.id)}
 if(S.sheet&&S.sheet.k==='bc')startCam();else if(camEl)stopCam();
 const fo=$('[data-focus]');if(fo){fo.focus();fo.removeAttribute('data-focus');if(S.scan)S.scan.items.forEach(x=>delete x.focus)}
 drawChart();tick(true)}
let lastBeep=0;
function tick(silent){if(!S.rest)return;const l=left(),r=S.rest;
 const a=$('#rt');if(a)a.textContent=fmtT(l);const b=$('#rt2');if(b)b.textContent=fmtT(l);
 const rp=$('#rp');if(rp)rp.style.strokeDashoffset=String(100-100*l/r.total);
 if(silent)return;
 const c=Math.ceil(l);if(l>0&&c<=3&&lastBeep!==c){lastBeep=c;beep(660,.12)}
 if(l<=0){S.rest=null;lastBeep=0;if(S.active)saveActive();beep(880,.6);try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}render(true)}}
setInterval(()=>tick(false),250);
if(window.ResizeObserver)new ResizeObserver(()=>drawChart()).observe($('main'));
document.addEventListener('focusout',()=>setTimeout(()=>{if(!dirty)return;const a=document.activeElement;if(!(a&&a.matches&&a.matches('input,textarea,select')))render(true)},80));

/* ---------- backup ---------- */
function exportData(){
 const data={app:'forma-pwa',v:1,at:new Date().toISOString(),settings:S.settings,dict:LS.get('dict',[])};for(const n of COLS)data[n]=S[n];
 const name='forma-'+today()+'.json',txt=JSON.stringify(data);
 const done=()=>{LS.set('lastBackup',Date.now());toast('Копію збережено');render(true)};
 const dl=()=>{const u=URL.createObjectURL(new Blob([txt],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);done()};
 try{const file=new File([txt],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:name}).then(done).catch(e=>{if(!e||e.name!=='AbortError')dl()});return}}catch(e){}
 dl()}
function importData(file){if(!file)return;const rd=new FileReader();
 rd.onload=()=>{let d;try{d=JSON.parse(rd.result)}catch(e){S.impMsg='Це не файл копії.';render(true);return}
  if(!d||typeof d!=='object'||!COLS.some(n=>Array.isArray(d[n]))){S.impMsg='У файлі немає даних цього додатку.';render(true);return}
  let added=0,upd=0;
  for(const n of COLS){if(!Array.isArray(d[n]))continue;const m=new Map(S[n].map(x=>[x.id,x]));
   for(const x of d[n]){if(!x||typeof x!=='object'||!x.id)continue;m.has(x.id)?upd++:added++;m.set(String(x.id),x)}
   S[n]=[...m.values()].sort(SORT[n]);LS.set(n,S[n])}
  if(Array.isArray(d.dict)){const cur=LS.get('dict',[]);for(const w of d.dict)if(typeof w==='string'&&w.length<40&&!cur.includes(w))cur.push(w);LS.set('dict',cur)}
  if(d.settings&&typeof d.settings==='object'){S.settings=merge(d.settings);LS.set('settings',S.settings);if(S.sheet&&S.sheet.k==='set')S.sheet.v=clone(S.settings)}
  S.impMsg=`Готово: додано ${added}, оновлено ${upd}.`;render(true)};
 rd.readAsText(file)}

/* ---------- actions ---------- */
function startRest(kind){const sec=kind==='ex'?num(S.settings.restEx):num(S.settings.restSet);if(sec<=0)return;S.rest={end:Date.now()+sec*1000,total:sec,kind};lastBeep=0}
function startFrom(p){unlockAudio();S.active={start:Date.now(),name:(p&&p.name)||'',cur:0,ex:((p&&p.ex)||[]).map(x=>({name:x.name,sets_n:parseInt(x.sets)||0,reps:String(x.reps||''),weight:num(x.weight)||'',note:x.note||'',url:x.url||'',vid:x.vid||'',sets:[]})),pains:[]};
 S.finished=false;S.rest=null;S.iw=S.ir=undefined;S.tab='train';saveActive();wake();render(true);scrollTo(0,0)}
function cleanPlan(D){return{name:String(D.name||'').trim()||'План '+fdate(today()),ex:D.ex.filter(x=>String(x.name).trim()).map(x=>({name:String(x.name).trim(),sets:parseInt(x.sets)||0,reps:String(x.reps||'').trim(),weight:num(x.weight),note:String(x.note||'').trim(),...(normUrl(x.url)?{url:normUrl(x.url)}:{}),...(x.vid?{vid:x.vid,vsize:x.vsize||0}:{})})),t:Date.now()}}
function localParse(t){return t.split(/\n+/).map(l=>l.trim()).filter(Boolean).map(l=>{let sets='',reps='',weight='',url='',tail='bad';const lk=l.match(/https?:\/\/\S+/i);if(lk){url=lk[0];l=l.replace(lk[0],' ').trim()}let m=null;const G=[...l.matchAll(/(\d+)\s*(?:[xх×*]|по|на)\s*(\d+)(?![\d.,]*\s*кг)(?!\s*[-–]\s*\d)/gi)];if(G.length>1||(G.length===1&&/по|на/i.test(G[0][0]))){const rl=[];G.forEach(g=>{for(let i=0;i<+g[1];i++)rl.push(+g[2])});if(rl.length){sets=rl.length;reps=rl.join('/');tail='';G.forEach(g=>{l=l.replace(g[0],' ')});l=l.replace(/\s*[,;+]\s*(?=[,;+\s]*$)/g,' ').replace(/(\s*[,;+]\s*){2,}/g,' ')}}if(reps){}else if((m=l.match(/(\d+)\s*[xх×*]\s*(\d+(?:\s*[-–]\s*\d+)?)/i))){sets=+m[1];reps=m[2].replace(/\s/g,'')}else if((m=l.match(/\d+(?:\s*\/\s*\d+)+/))){reps=m[0].replace(/\s/g,'');sets=reps.split('/').length}else if((m=l.match(/(\d+)\s*(?:підх\S*\s*)?(?:на|по|x|х|×)?\s*макс\S*/i))){sets=+m[1];reps='макс'}if(m&&sets>0&&reps)tail='';const w=l.match(/(\d+(?:[.,]\d+)?)\s*кг/i);if(w)weight=num(w[1]);const name=l.replace(m?m[0]:'','').replace(w?w[0]:'','').replace(/^[\d.)\-•*\s]+/,'').replace(/[\s,;:–-]+$/,'').trim();return{name,sets,reps,weight,note:'',url,tail}}).filter(x=>x.name)}
/* ---------- перевірка назв вправ ---------- */
const VOC_BASE='ez або арнольд арнольда берпі блок блоку блоків блоці боки болгарська болгарський болгарські брусах бруси брусся біг бігу бік біцепс біцепса біцепси в вбік вгору вертикальна вертикальний вертикального верхнього верхній випад випадами випади випадів вис висом висі вниз вперед вузький вузьким від відведення відведеннями віджимання віджиманнями віджимань гантелей гантелею гантель гантельна гантельний гантелю гантеля гантелями гантелі гир гирею гирю гиря гирі гоблет голови головою голову горизонтальна горизонтальний горизонтального горизонтальній гриф грифа грифом грудей груди грудних грудні грудь гума гумка гумкою гумою гіперекстензія гіперекстензії двома до еспандер еспандером жим жими жимова жимом жиму з за зведення зводження зворотний зворотним згинання зі й кожною кожну кожній колін коліна колінами колінах коліні кросовер кросовера кросовері лава лавка лавки лаву лавці лаві лежачи лежачий лежачі литки литкові литок мах махами махи махів мертва мертвій молот молоти молотки молоток між на над назад нахил нахилом нахилу нахилі нейтральним нижнього нижній нога ногами ноги ногою ногу носках носки носок ніг обернений оберненим обома один одна одним одноручна одноручний одноручну одною одну одній однією перед перекладина перекладині планка планки плече плечей плечем плечі по похила похилою похилої похилу похилій пояс пояса поясу прес преса пресу приведення присід присідання присідань присіди прогулянка прямим пуловер під підборіддю підборіддя підйом підйоми підйомом підйому підтягування підтягувань резинка резинкою розведення розводка розводки розводку розгинання рук руками руки рукою руку румунська румунській руці себе середнім сидячи сидячий сидячі скакалка скакалкою скручування скручувань сміт сміта смітта сміті собою собі спина спини спину становa станова становою сторони сторону сторін стоячи стоячий стоячі стрибки стрибків сумо сідниць сідниці сідничний т-гриф т-грифа та тренажер тренажера тренажерах тренажері трицепс трицепса трицепси турнік турніку тяга тяги тягою тягу тяжка у фермерська французька французький фронтальна фронтальне фронтальний фронтальні хамер хаммер хаммері хват хватом ходьба через широкий широким шию шиї шраги шрагів штанга штанги штангою штангу штанзі і із ізолюючий ікри'.split(' ');
function wnorm(w){return String(w||'').toLowerCase().replace(/[’ʼ`ʹ]/g,"'").replace(/ё/g,'е')}
function vocab(){const v=new Set(VOC_BASE);for(const w of LS.get('dict',[]))v.add(wnorm(w));return v}
function nameWords(n){return (wnorm(n).match(/[a-zа-яіїєґ'][a-zа-яіїєґ'-]*/gi)||[]).map(w=>w.replace(/^[-']+|[-']+$/g,'')).filter(Boolean)}
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function nearW(w,V){let best='',bd=99;const lim=w.length<=4?1:w.length<=8?2:3;for(const x of V){if(Math.abs(x.length-w.length)>lim)continue;const d=lev(w,x)+(x[0]===w[0]?0:0.5);if(d<bd){bd=d;best=x}}return bd<=lim?best:''}
function fixCase(src,rep){return src[0]===src[0].toUpperCase()&&src[0]!==src[0].toLowerCase()?rep[0].toUpperCase()+rep.slice(1):rep}
function exErr(x,V){V=V||vocab();const name=String(x.name||'');const bad=[...new Set(nameWords(name).filter(w=>!V.has(w)&&!w.split('-').every(p=>V.has(p))))];
 let sug='';if(bad.length){let out=name,ok=true;for(const w of bad){const r=nearW(w,V);if(!r){ok=false;continue}out=out.replace(new RegExp('(^|[^a-zа-яіїєґ\'’ʼ])('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?=$|[^a-zа-яіїєґ\'’ʼ])','iu'),(a,pre,orig)=>pre+fixCase(orig,r))}if(out!==name)sug=out}
 const tail=x.tail==='bad'&&!(parseInt(x.sets)>0&&String(x.reps||'').trim());
 return{bad,sug,tail,any:bad.length>0||tail}}
function draftErrs(){if(!S.draft)return 0;const V=vocab();return S.draft.ex.filter(x=>String(x.name||'').trim()&&exErr(x,V).any).length}
function errHtml(x,i,V){const E=exErr(x,V);if(!E.any)return '';let h='';
 if(E.bad.length)h+=`<p class=derr>Помилка в назві вправи, перевір орфографію: ${E.bad.map(w=>'«'+esc(w)+'»').join(', ')}.</p>${E.sug?`<p class=muted>Може, «${esc(E.sug)}»?</p>`:''}<div class=row>${E.sug?`<button class=btn data-a=dFix data-i=${i}>Виправити</button>`:''}<button class=ghost data-a=dKeep data-i=${i}>Залишити як є</button></div>`;
 if(E.tail)h+=`<p class=derr>Не розпізнав підходи. Впиши підходи й повтори або виправ рядок у тексті тренера (формат 16/12/10/10, «4 по 16, 3 по 12» чи «4 на максимум»).</p>`;
 return h}
function errTop(n){return n?`<p class="derr top">Збій: ${n===1?'1 вправа з помилкою':n+' вправи з помилками'}. Поки не виправиш, план не збережеться.</p>`:''}
function refreshErrs(){if(!S.draft)return;const V=vocab();S.draft.ex.forEach((x,i)=>{const b=$('#de'+i);if(b){const h=String(x.name||'').trim()?errHtml(x,i,V):'';b.innerHTML=h;const dx=b.closest('.dx');if(dx)dx.classList.toggle('bad',!!h)}});const t=$('#detop');if(t)t.innerHTML=errTop(draftErrs())}
function pushScan(item){if(!S.scan||S.scan.busy||S.scan.editId)S.scan={items:[]};S.scan.msg='';item.focus=1;S.scan.items.push(item);render(true)}
function mdFrom(m){m=m||{};return{id:m.id||'',name:m.name||'',dose:m.dose||'',kind:m.kind||'daily',daysT:(m.days||[]).join(', '),wd:clone(m.wd||[]),n:m.n||'',dates:clone(m.dates||[]),dIn:'',timesT:(m.times||[]).join(', '),start:m.start||today(),end:m.end||'',note:m.note||'',off:!!m.off,t:m.t||Date.now()}}

const ACT={
 tab:i=>{S.tab=i;LS.set('tab',i);S.confirm='';render(true);scrollTo(0,0)},
 settings:()=>{S.impMsg='';S.sheet={k:'set',v:clone(S.settings),gkey:gkey(),gmsg:''};render(true)},
 close:()=>{if(S.sheet&&S.sheet.k==='vid'&&vUrl){URL.revokeObjectURL(vUrl);vUrl=null}if(S.sheet&&S.sheet.k==='bc'&&S.menuBack){try{stopCam()}catch(e){}S.sheet=S.menuBack;S.menuBack=null;S.confirm='';render(true);return}S.sheet=null;S.confirm='';render(true)},
 ask:i=>{S.confirm=i;render(true)},
 more15:()=>{S.histN+=15;render(true)},
 toggle:i=>{S.open[i]=!S.open[i];render(true)},
 start:i=>{startFrom(i?S.plans.find(p=>p.id===i):null)},
 editPlan:i=>{const p=S.plans.find(x=>x.id===i);if(!p)return;S.draft={id:p.id,name:p.name,ex:clone(p.ex||[]).map(x=>({...x,sets:x.sets||'',weight:x.weight||'',note:x.note||''}))};render(true);scrollTo(0,0)},
 delPlan:i=>{S.confirm='';del('plans',i);render(true);gcVideos()},
 delW:i=>{S.confirm='';del('workouts',i);render(true)},
 newPlan:()=>{S.draft={name:'',ex:[{name:'',sets:'',reps:'',weight:'',note:''}]};render(true);scrollTo(0,0)},
 parse:()=>{const txt=S.imp.trim();if(!txt){toast('Встав текст плану');return}const ex=localParse(txt).slice(0,30);if(!ex.length){toast('Не знайшов вправ. Склади план вручну.');return}S.draft={name:'',ex};render(true);scrollTo(0,0);const n=draftErrs();if(n)toast('Збій: помилка в назві вправи, перевір орфографію')},
 dAdd:()=>{S.draft.ex.push({name:'',sets:'',reps:'',weight:'',note:''});render(true)},
 dDel:i=>{S.draft.ex.splice(+i,1);render(true)},
 dFix:i=>{const x=S.draft&&S.draft.ex[+i];if(!x)return;const E=exErr(x);if(E.sug)x.name=E.sug;render(true)},
 dKeep:i=>{const x=S.draft&&S.draft.ex[+i];if(!x)return;const E=exErr(x);if(E.bad.length){const d=LS.get('dict',[]);for(const w of E.bad)if(!d.includes(w))d.push(w);LS.set('dict',d);toast('Запам’ятав: '+E.bad.join(', '))}render(true)},
 dCancel:()=>{S.draft=null;render(true);gcVideos()},
 dSave:()=>{if(draftErrs()){toast('Збій: спершу виправ помилки в назвах');render(true);scrollTo(0,0);return}const p=cleanPlan(S.draft);if(!p.ex.length){toast('Додай хоча б одну вправу');return}put('plans',S.draft.id||newId(),p);S.draft=null;S.imp='';toast('План збережено');render(true);gcVideos()},
 dStart:()=>{if(draftErrs()){toast('Збій: спершу виправ помилки в назвах');render(true);scrollTo(0,0);return}const p=cleanPlan(S.draft);if(!p.ex.length){toast('Додай хоча б одну вправу');return}put('plans',S.draft.id||newId(),p);S.draft=null;S.imp='';startFrom(p)},
 setDone:()=>{const A=S.active,e=A.ex[A.cur];if(!e)return;const pre=prefill(e);const w=num(S.iw??pre.w),r=num(S.ir??pre.r);if(!r){toast('Вкажи кількість повторів');return}
  e.sets.push({w,r,t:Date.now()});S.iw=S.ir=undefined;
  if(e.sets.length<target(e))startRest('set');
  else{const j=nextIdx();if(j<0){saveActive();ACT.finish();return}A.cur=j;startRest('ex')}
  saveActive();render(true);scrollTo(0,0)},
 skip:()=>{S.rest=null;saveActive();render(true)},
 staleGo:()=>{S.stale=false;S.confirm='';render(true);scrollTo(0,0)},
 plus30:()=>{if(S.rest){S.rest.end+=30000;S.rest.total+=30}tick(true)},
 goEx:i=>{S.active.cur=+i;S.iw=S.ir=undefined;saveActive();render(true);scrollTo(0,0)},
 delSet:(i,j)=>{S.active.ex[+i].sets.splice(+j,1);saveActive();render(true)},
 addEx:()=>{const n=S.newEx.trim();if(!n)return;const A=S.active;A.ex.push({name:n,sets_n:0,reps:'',weight:'',note:'',sets:[]});const c=A.ex[A.cur];if(!c||c.sets.length>=target(c))A.cur=A.ex.length-1;S.newEx='';saveActive();render(true)},
 pain:()=>{S.sheet={k:'pain',part:'',side:'',note:''};render(true)},
 pPart:i=>{S.sheet.part=i;render(true)},
 pSide:i=>{S.sheet.side=S.sheet.side===i?'':i;render(true)},
 pSave:()=>{const sh=S.sheet;if(!sh.part){toast('Обери, що болить');return}const c=S.active.ex[S.active.cur];S.active.pains.push({t:Date.now(),ex:c?c.name:'',part:sh.part,side:sh.side,note:sh.note.trim()});saveActive();S.sheet=null;toast('Записав');render(true)},
 finish:()=>{S.confirm='';S.sheet={k:'fin',mood:0,hurt:[...new Set(S.active.pains.map(p=>p.part))],none:false,note:''};render(true)},
 mood:i=>{S.sheet.mood=+i;render(true)},
 hurt:i=>{const h=S.sheet.hurt;const k=h.indexOf(i);k<0?h.push(i):h.splice(k,1);S.sheet.none=false;render(true)},
 noHurt:()=>{S.sheet.none=!S.sheet.none;if(S.sheet.none)S.sheet.hurt=[];render(true)},
 finSave:()=>{const A=S.active,sh=S.sheet;const w={start:A.start,end:Date.now(),date:dstr(new Date(A.start)),name:A.name||'',ex:A.ex.map(x=>({name:x.name,sets:x.sets.map(s=>({w:num(s.w),r:num(s.r)})),...(x.reps?{plan:String(x.reps)}:{}),...(String(x.note||'').trim()?{note:String(x.note).trim()}:{})})),pains:A.pains,mood:sh.mood||0,hurt:sh.hurt,note:sh.note.trim()};
  const id=newId();put('workouts',id,w);S.stale=false;S.finished=true;S.active=null;S.rest=null;S.sheet={k:'done',id};saveActive();render(true);scrollTo(0,0)},
 rep:i=>openRep(i),repSend:i=>shareImg(i),repTxt:i=>shareReport(i),
 repImg:i=>openRep(i),
 look:i=>openRep(i),
 cardio:i=>{const w=S.workouts.find(x=>x.id===i);if(!w)return;closeFocus();S.sheet={k:'cardio',id:i,v:w.cardio||'',had:!!w.cardio};render(true)},
 cardioSave:()=>{const sh=S.sheet,w=S.workouts.find(x=>x.id===sh.id);if(!w)return;const v=String(sh.v||'').trim().slice(0,120);if(v)w.cardio=v;else delete w.cardio;put('workouts',w.id,w);S.sheet=null;toast(v?'Кардіо додано':'Кардіо прибрано');render(true)},
 cardioDel:()=>{const sh=S.sheet,w=S.workouts.find(x=>x.id===sh.id);if(!w)return;delete w.cardio;put('workouts',w.id,w);S.sheet=null;toast('Кардіо прибрано');render(true)},
 vPlay:(i,j)=>playVideo(i,j),
 anim:i=>{if(!window.FormaAnim)return;S.sheet={k:'anim',id:i};render(true)},
 vDel:i=>{const x=S.draft&&S.draft.ex[+i];if(!x)return;delete x.vid;delete x.vsize;render(true)},
 repCopy:()=>{const sh=S.sheet;if(sh&&sh.id){const w=S.workouts.find(x=>x.id===sh.id);if(w){const m=String(sh.cm||'').trim(),n=String(sh.cn||'').trim();if(m)w.cardioMin=m;else delete w.cardioMin;if(n)w.cardioNote=n;else delete w.cardioNote;delete w.cardio;put('workouts',w.id,w)}}const t=$('#reptxt');if(t){t.focus();t.select();try{document.execCommand('copy');toast('Скопійовано')}catch(e){}}},
 discard:()=>{S.stale=false;S.finished=true;S.active=null;S.rest=null;S.sheet=null;S.confirm='';saveActive();render(true)},
 day:i=>{const n=addDays(S.day,+i);if(n<=today())S.day=n;S.scan=null;render(true)},
 meal:i=>{S.meal=i;render(true)},
 manual:()=>pushScan({name:'',kcal:'',p:'',f:'',c:'',g:'',src:'manual'}),
 recent:i=>{const f=S.food.find(x=>x.id===i);if(f){S.fq='';pushScan({name:f.name,kcal:f.kcal,p:f.p,f:f.f,c:f.c,g:'',src:'own',bc:f.bc||''})}},
 copyY:()=>{const y=S.food.filter(f=>f.date===addDays(S.day,-1));if(!y.length){toast('Учора нічого не записано');return}y.forEach((f,i)=>put('food',newId(),{...f,date:S.day,t:Date.now()+i}));toast('Скопіював '+y.length+' позицій. Зайве видали.');render(true)},
 scDel:i=>{S.scan.items.splice(+i,1);if(!S.scan.items.length)S.scan=null;render(true)},
 scCancel:()=>{S.scan=null;render(true)},
 scAdd:()=>{const sc=S.scan;const ok=sc.items.filter(x=>String(x.name).trim()&&num(x.g)>0);
  if(!ok.length){toast('Впиши назву і скільки грамів з’їв');return}
  const left=sc.items.filter(x=>!ok.includes(x));
  for(const x of ok){const old=sc.editId&&S.food.find(f=>f.id===sc.editId);put('food',sc.editId||newId(),{date:old?old.date:S.day,name:String(x.name).trim(),g:r1(num(x.g)),kcal:r1(num(x.kcal)),p:r1(num(x.p)),f:r1(num(x.f)),c:r1(num(x.c)),src:old?old.src||'manual':(x.src||'manual'),t:old?old.t:Date.now(),meal:S.meal,...((x.bc||(old&&old.bc))?{bc:String(x.bc||old.bc)}:{})})}
  S.scan=left.length&&!sc.editId?{items:left,msg:'Для цих продуктів ще не вказані назва або грами.'}:null;toast(sc.editId?'Збережено':'Додано');render(true)},
 fEdit:i=>{const f=S.food.find(x=>x.id===i);if(!f)return;if(MEALS.some(m=>m[0]===f.meal))S.meal=f.meal;S.scan={editId:f.id,items:[{name:f.name,kcal:f.kcal,p:f.p,f:f.f,c:f.c,g:f.g,bc:f.bc||''}]};render(true);const c=$('.card');if(c)c.scrollIntoView({block:'start'})},
 mAdd:i=>{const m=S.menus.find(x=>x.id===i);if(!m)return;const t0=Date.now();m.items.forEach((x,j)=>put('food',newId(),{date:S.day,name:x.name,g:x.g,...(num(x.pc)>0?{pc:x.pc,pcs:x.pcs}:{}),kcal:x.kcal,p:x.p,f:x.f,c:x.c,src:'menu',meal:m.meal,t:t0+j}));S.sheet=null;toast(`Додав у ${mLabel(m.meal).toLowerCase()}`);render(true)},
 mEdit:i=>{const m=S.menus.find(x=>x.id===i);if(!m)return;S.sheet={k:'menu',id:m.id,name:m.name,meal:m.meal,items:clone(m.items)};render(true)},
 mOpen:k=>openPlate(k),
 mBack:()=>openPlate(S.sheet.meal),
 mNew:()=>{S.sheet={k:'menu',id:'',name:'',meal:(S.sheet&&S.sheet.meal)||S.meal,items:[{name:'',g:'',kcal:'',p:'',f:'',c:''}]};render(true)},
 mFrom:k=>{const known=MEALS.map(m=>m[0]);const it=S.food.filter(f=>f.date===S.day&&(k?f.meal===k:!known.includes(f.meal)));if(!it.length)return;S.sheet={k:'menu',id:'',name:'',meal:k||S.meal,items:it.map(f=>({name:f.name,g:f.g,kcal:f.kcal,p:f.p,f:f.f,c:f.c}))};render(true)},
 mMeal:k=>{S.sheet.meal=k;render(true)},
 mBc:()=>{S.menuBack=S.sheet;S.sheet={k:'bc',msg:'',code:''};render(true)},
 mItem:()=>{S.sheet.items.push({name:'',g:'',kcal:'',p:'',f:'',c:''});render(true)},
 mDel:i=>{S.sheet.items.splice(+i,1);render(true)},
 mSave:()=>mSave(),
 mRm:i=>{S.confirm='';const mm=S.sheet.meal;del('menus',i);toast('Видалено');openPlate(mm)},
 pTog:i=>{const sh=S.sheet,x=S.shelf.find(z=>z.id===i);if(!sh||sh.k!=='plate'||!x)return;const el=$('#shi-'+i);if(sh.sel[i]!==undefined)delete sh.sel[i];else{const inp=el&&el.querySelector('input');sh.sel[i]=inp&&num(inp.value)>0?inp.value:shDef(x)}
  if(el){el.classList.toggle('on',sh.sel[i]!==undefined);const inp=el.querySelector('input');if(inp&&sh.sel[i]!==undefined)inp.value=sh.sel[i]}const ps=$('#plsum');if(ps)ps.innerHTML=plSum(sh)},
 pAdd:()=>{const sh=S.sheet,it=plItems(sh);if(!it.length){toast('Вибери хоча б один продукт');return}const t0=Date.now();it.forEach((x,j)=>put('food',newId(),{date:S.day,name:x.name,g:r1(x.g),...(x.pc?{pc:x.pc,pcs:x.pcs}:{}),kcal:x.kcal,p:x.p,f:x.f,c:x.c,src:'plate',meal:sh.meal,t:t0+j}));S.sheet=null;toast(`Додав у ${mLabel(sh.meal).toLowerCase()}`);render(true)},
 pFav:()=>{const sh=S.sheet,it=plItems(sh);if(!it.length){toast('Спершу вибери продукти');return}put('menus',newId(),{name:String(sh.name||'').trim(),meal:sh.meal,items:it.map(x=>({...x,g:r1(x.g)})),o:Math.max(0,...S.menus.map(m=>m.o||0))+1,t:Date.now()});toast('Збережено в улюблені');openPlate(sh.meal,sh.sel)},
 shNew:()=>{S.plateBack=S.sheet;S.sheet={k:'shelfItem',id:'',name:'',cat:'protein',unit:'g',g:100,pc:'',n:'',kcal:'',p:'',f:'',c:'',msg:''};render(true)},
 shEdit:i=>{const x=S.shelf.find(z=>z.id===i);if(!x)return;S.plateBack=S.sheet;S.sheet={k:'shelfItem',id:x.id,name:x.name,cat:x.cat,unit:num(x.pc)>0?'pc':'g',g:x.g,pc:x.pc||'',n:x.n||'',kcal:x.kcal,p:x.p,f:x.f,c:x.c,bc:x.bc||'',msg:''};render(true)},
 shCat:k=>{S.sheet.cat=k;render(true)},
 shUnit:k=>{const sh=S.sheet;sh.unit=k;if(k==='pc'){if(!num(sh.n))sh.n=1;if(!num(sh.pc))sh.pc=num(sh.g)>0&&num(sh.g)<=500?r1(num(sh.g)/num(sh.n)):''}render(true)},
 shBc:()=>{S.menuBack=S.sheet;S.sheet={k:'bc',msg:'',code:''};render(true)},
 shBack:()=>{const b=S.plateBack;S.plateBack=null;if(b)openPlate(b.meal,b.sel);else{S.sheet=null;render(true)}},
 shSave:()=>{const sh=S.sheet,name=String(sh.name||'').trim();if(!name){toast('Впиши назву');return}const isPc=sh.unit==='pc';if(isPc){if(!(num(sh.pc)>0)){toast('Впиши вагу однієї штуки');return}if(!(num(sh.n)>0))sh.n=1;sh.g=r1(num(sh.pc)*num(sh.n))}else if(!(num(sh.g)>0)){toast('Впиши звичну порцію в грамах');return}
  const old=sh.id&&S.shelf.find(z=>z.id===sh.id),id=sh.id||newId();put('shelf',id,{cat:sh.cat,name,g:r1(num(sh.g)),...(isPc?{pc:r1(num(sh.pc)),n:r1(num(sh.n))}:{}),kcal:r1(num(sh.kcal)),p:r1(num(sh.p)),f:r1(num(sh.f)),c:r1(num(sh.c)),...(sh.bc?{bc:sh.bc}:{}),o:old?old.o:Math.max(0,...S.shelf.map(z=>z.o||0))+1,t:Date.now()});
  const b=S.plateBack;S.plateBack=null;toast('Збережено на полицю');if(b){const sel={...b.sel};if(!sh.id)sel[id]=isPc?r1(num(sh.n)):r1(num(sh.g));else if(sel[id]!==undefined)sel[id]=isPc?r1(num(sh.n)):r1(num(sh.g));openPlate(b.meal,sel)}else{S.sheet=null;render(true)}},
 shRm:i=>{S.confirm='';del('shelf',i);const b=S.plateBack;S.plateBack=null;toast('Прибрав з полиці');if(b){const sel={...b.sel};delete sel[i];openPlate(b.meal,sel)}else{S.sheet=null;render(true)}},
 fDel:i=>{S.confirm='';del('food',i);render(true)},
 take:k=>{const [id,d,tm]=k.split('|');const m=S.meds.find(x=>x.id===id);if(!m||logOf(k))return;put('medlog',newId(),{k,medId:id,name:m.name,dose:m.dose||'',d,tm,t:Date.now()});toast('Записав: '+m.name+' о '+ftime(Date.now()));render(true)},
 unTake:i=>{S.confirm='';del('medlog',i);render(true)},
 mdNew:()=>{S.md=mdFrom(null);render(true);scrollTo(0,0)},
 mdEdit:i=>{const m=S.meds.find(x=>x.id===i);if(m){S.md=mdFrom(m);render(true);scrollTo(0,0)}},
 mdKind:i=>{S.md.kind=i;render(true)},
 mdWd:i=>{const a=S.md.wd,n=+i,k=a.indexOf(n);k<0?a.push(n):a.splice(k,1);a.sort();render(true)},
 mdDateAdd:()=>{const d=S.md.dIn;if(!/^\d{4}-\d\d-\d\d$/.test(d)){toast('Обери дату');return}if(!S.md.dates.includes(d))S.md.dates.push(d);S.md.dates.sort();S.md.dIn='';render(true)},
 mdDateDel:i=>{S.md.dates=S.md.dates.filter(d=>d!==i);render(true)},
 mdOff:()=>{S.md.off=!S.md.off;render(true)},
 mdCancel:()=>{S.md=null;S.confirm='';render(true)},
 mdDel:i=>{S.confirm='';del('meds',i);S.md=null;toast('Видалено. Історія відміток лишилась.');render(true)},
 mdSave:()=>{const M=S.md;const name=String(M.name).trim();if(!name){toast('Впиши назву');return}
  const o={name,dose:String(M.dose).trim(),kind:M.kind,times:parseTimes(M.timesT),start:M.start||today(),end:M.end||'',note:String(M.note).trim(),off:!!M.off,t:M.t};
  if(String(M.timesT).trim()&&!o.times.length){toast('Час пиши так: 08:00, 20:00');return}
  if(M.kind==='month'){o.days=[...new Set(String(M.daysT).split(/[^\d]+/).map(Number).filter(n=>n>=1&&n<=31))].sort((a,b)=>a-b);if(!o.days.length){toast('Впиши числа, напр. 5, 10, 15');return}}
  if(M.kind==='week'){o.wd=M.wd.slice();if(!o.wd.length){toast('Обери дні тижня');return}}
  if(M.kind==='every'){o.n=Math.max(1,parseInt(M.n)||0);if(!parseInt(M.n)){toast('Впиши, кожні скільки днів');return}}
  if(M.kind==='dates'){o.dates=M.dates.slice();if(!o.dates.length){toast('Додай хоча б одну дату');return}}
  if(o.end&&o.end<o.start){toast('Кінець раніше за початок');return}
  put('meds',M.id||newId(),o);S.md=null;toast('Збережено');render(true)},
 exp:()=>exportData(),
 setSave:()=>{const v=S.sheet.v;const n=(x,d)=>Math.max(0,Math.round(num(x)))||d;const s={restSet:n(v.restSet,0),restEx:n(v.restEx,0),sets:n(v.sets,4),goals:{kcal:n(v.goals.kcal,DEF.goals.kcal),p:n(v.goals.p,DEF.goals.p),f:n(v.goals.f,DEF.goals.f),c:n(v.goals.c,DEF.goals.c)}};
  if(String(S.sheet.gkey||'').trim()!==gkey())LS.set('gkey',String(S.sheet.gkey||'').trim()||null);
  S.settings=s;LS.set('settings',s);S.sheet=null;toast('Збережено');render(true)},
 gTest:async()=>{const sh=S.sheet;const k=String(sh.gkey||'').trim();LS.set('gkey',k||null);if(!k){sh.gmsg='Встав ключ.';render(true);return}
  sh.gmsg='Перевіряю…';render(true);let m;try{await gemini('Відповідай тільки JSON: {"ok":true}');m='Ключ працює. Можна фотографувати їжу.'}catch(e){m=gErr(e)}
  if(S.sheet===sh){sh.gmsg=m;render(true)}else toast(m)},
 gClr:()=>{LS.set('gkey',null);S.sheet.gkey='';S.sheet.gmsg='Ключ прибрав.';render(true)},
 bc:()=>{S.sheet={k:'bc',msg:'',code:''};render(true)},
 bcGo:()=>{const c=String((S.sheet&&S.sheet.code)||'').replace(/\D/g,'');if(c.length<6){toast('Впиши цифри під штрих-кодом');return}bcFound(c)},
 pick:i=>{const x=S.res[+i];if(!x)return;S.fq='';pushScan({name:x.name,kcal:x.kcal,p:x.p,f:x.f,c:x.c,g:'',src:x.src,bc:x.bc||''})},
 acPick:(i,j)=>{const it=S.scan&&S.scan.items[+i],x=(S.acRes[i]||[])[+j];if(!it||!x)return;Object.assign(it,{name:x.name,kcal:x.kcal,p:x.p,f:x.f,c:x.c,focus:1});if(!S.scan.editId)it.src=x.src;if(x.bc&&!it.bc)it.bc=x.bc;S.acRes={};render(true)},
 ftGo:()=>ftGo()
};

function setPath(p,v){const k=p.split('.');let o=S;for(let n=0;n<k.length-1;n++){o=o==null?null:o[k[n]];if(o==null)return}o[k[k.length-1]]=v}
document.addEventListener('click',e=>{const sh=$('#sheet');if(e.target===sh){ACT.close();return}
 const b=e.target.closest('[data-a]');if(!b||b.disabled)return;unlockAudio();const f=ACT[b.dataset.a];if(f){e.preventDefault();f(b.dataset.i,b.dataset.j,b)}});
document.addEventListener('input',e=>{const el=e.target;if(el.dataset&&el.dataset.b){setPath(el.dataset.b,el.value);if(S.active&&(el.dataset.b==='iw'||el.dataset.b==='ir'))saveActive();if(/^sheet\.c[mn]$/.test(el.dataset.b)&&S.sheet&&S.sheet.k==='rep'){const w=S.workouts.find(x=>x.id===S.sheet.id),t=$('#reptxt'),im=$('#repimg');if(w&&t)t.value=report(w,S.sheet.cm,S.sheet.cn);if(w&&im){clearTimeout(S._ri);S._ri=setTimeout(()=>{const u=cardPNG(w,S.sheet.cm,S.sheet.cn);if(u)im.src=u},250)}}if(el.dataset.b==='fq'){const l=$('#pl');if(l)l.innerHTML=prodChips()}if(/^sheet\.sel\./.test(el.dataset.b)&&S.sheet&&S.sheet.k==='plate'){const ps=$('#plsum');if(ps)ps.innerHTML=plSum(S.sheet)}if(/^draft\.ex\.\d+\.(name|sets|reps)$/.test(el.dataset.b)){clearTimeout(S._et);S._et=setTimeout(refreshErrs,350)}
  const m=el.dataset.b.match(/^scan\.items\.(\d+)\.name$/);if(m){const box=$('#ac'+m[1]);if(box){const L=foodFind(el.value,6);S.acRes[m[1]]=L;box.innerHTML=L.map((x,j)=>resBtn(x,'acPick',m[1],j)).join('')}}}});
document.addEventListener('change',e=>{const el=e.target;const ff=el.dataset&&el.dataset.f;if(ff==='imp'){importData(el.files&&el.files[0]);el.value=''}else if(ff==='photo'){photo(el.files&&el.files[0]);el.value=''}else if(ff==='bcph'){bcPhoto(el.files&&el.files[0]);el.value=''}else if(ff==='vid'){addVideo(el.dataset.i,el.files&&el.files[0]);el.value=''}else if(el.tagName==='SELECT'&&el.dataset.b){setPath(el.dataset.b,el.value);render(true)}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset){const b=e.target.dataset.b;if(b==='newEx'){e.preventDefault();ACT.addEx()}else if(b==='ft'){e.preventDefault();ftGo()}else if(b==='sheet.code'){e.preventDefault();ACT.bcGo()}}});
window.addEventListener('pagehide',()=>{if(S.active)saveActive()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.active)saveActive();if(!document.hidden){if(S.base!==today()){S.base=today();S.day=today()}tick(false);if(S.active)wake();render()}});

try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
draw();
}
