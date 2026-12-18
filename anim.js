'use strict';
/* Форма: анімовані схеми техніки вправ. Оригінальні схеми, без сторонніх відео. */
(function(){
const O='#F39200',BODY='#EDEDED',FAR='#707070',DARK='#151515';
const L={tor:52,neck:5,head:10,th:36,sh:36,ua:28,fa:26};
const rad=d=>d*Math.PI/180;
// angle convention: 0 = down, 90 = right, 180 = up, 270 = left
const at=(x,y,len,a)=>[x+len*Math.sin(rad(a)),y+len*Math.cos(rad(a))];
function ik(ax,ay,tx,ty,l1,l2,s){const dx=tx-ax,dy=ty-ay,d=Math.hypot(dx,dy)||1e-6;
 const dd=Math.min(Math.max(d,Math.abs(l1-l2)+.5),l1+l2-.05),base=Math.atan2(dy,dx);
 const a=Math.acos(Math.min(1,Math.max(-1,(l1*l1+dd*dd-l2*l2)/(2*l1*dd))));
 return{j:[ax+l1*Math.cos(base+s*a),ay+l1*Math.sin(base+s*a)],e:[ax+dd*Math.cos(base),ay+dd*Math.sin(base)]}}
const ease=t=>.5-.5*Math.cos(Math.PI*t);
const f1=n=>Math.round(n*10)/10;
const line=(a,b,c,w)=>`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const poly=(pts,c,w)=>`<polyline points="${pts.map(p=>f1(p[0])+','+f1(p[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const circ=(p,r,fill,stroke,sw)=>`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${sw||2}"`:''}/>`;
const rect=(x,y,w,h,r)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r||2}" fill="#2a2a2a" stroke="#4a4a4a" stroke-width="1.5"/>`;
const plate=(p,r)=>circ(p,r,DARK,O,3)+circ(p,2.5,O);
const dbEnd=p=>circ(p,6.5,DARK,O,3);
const dbSide=(p,a)=>{const dx=10*Math.cos(rad(a||0)),dy=10*Math.sin(rad(a||0));return line([p[0]-dx,p[1]-dy],[p[0]+dx,p[1]+dy],O,3)+circ([p[0]-dx,p[1]-dy],5.5,DARK,O,2.5)+circ([p[0]+dx,p[1]+dy],5.5,DARK,O,2.5)};
const benchFlat=(x1,x2,top,floor)=>rect(x1,top,x2-x1,7,3)+line([x1+14,top+7],[x1+14,floor],'#4a4a4a',4)+line([x2-14,top+7],[x2-14,floor],'#4a4a4a',4);

/* side view figure; N = near side (bright), F = far side (grey) */
function side(p,o){const hip=[p.hx,p.hy],sh=at(p.hx,p.hy,L.tor,p.tor),hd=at(sh[0],sh[1],L.neck+L.head,p.tor+(p.hd||0));
 if(p.wa!=null){const w=at(sh[0],sh[1],p.wd,p.wa);p.wNx=w[0];p.wNy=w[1]}
 const leg=(fx,fy,s)=>ik(hip[0],hip[1],fx,fy,L.th,L.sh,s),arm=(wx,wy,s)=>ik(sh[0],sh[1],wx,wy,L.ua,L.fa,s);
 const lN=leg(p.fNx,p.fNy,o.bf),lF=leg(p.fFx??p.fNx,p.fFy??p.fNy,o.bfF??o.bf),aN=arm(p.wNx,p.wNy,o.bw),aF=arm(p.wFx??p.wNx,p.wFy??p.wNy,o.bwF??o.bw);
 const J={hip,shoulder:sh,head:hd,knee:lN.j,foot:lN.e,elbow:aN.j,wrist:aN.e,elbowF:aF.j,wristF:aF.e,back:[(hip[0]+sh[0])/2,(hip[1]+sh[1])/2]};
 let s=poly([hip,lF.j,lF.e],FAR,7)+poly([sh,aF.j,aF.e],FAR,6);
 if(o.equipBehind)s+=o.equip(J,p);
 s+=line(hip,sh,BODY,10)+poly([hip,lN.j,lN.e],BODY,7.5)+circ(hd,L.head,BODY);
 if(!o.equipBehind&&o.equipUnderArm)s+=o.equip(J,p);
 s+=poly([sh,aN.j,aN.e],BODY,6.5);
 if(!o.equipBehind&&!o.equipUnderArm&&o.equip)s+=o.equip(J,p);
 return{svg:s,J}}

/* front view figure: R = viewer's right */
function front(p,o){const cx=p.cx,ny=p.ny,hy=p.hy,sw=17,hw=9;
 const shR=[cx+sw,ny+4],shL=[cx-sw,ny+4],hpR=[cx+hw,hy],hpL=[cx-hw,hy],hd=[cx,ny-L.neck-L.head];
 if(p.wa!=null){const w=at(shR[0],shR[1],p.wd,p.wa);p.wRx=w[0];p.wy=w[1]}
 const lR=ik(hpR[0],hpR[1],p.fRx,p.fy,L.th,L.sh,-1),lL=ik(hpL[0],hpL[1],p.fLx,p.fy,L.th,L.sh,1);
 const aR=ik(shR[0],shR[1],p.wRx,p.wy,L.ua,L.fa,o.bw),aL=ik(shL[0],shL[1],2*cx-p.wRx,p.wy,L.ua,L.fa,-o.bw);
 const J={shoulder:shR,elbow:aR.j,wrist:aR.e,hip:hpR,knee:lR.j,head:hd,back:[cx,(ny+hy)/2]};
 let s=poly([hpR,lR.j,lR.e],BODY,7.5)+poly([hpL,lL.j,lL.e],BODY,7.5)+
  `<path d="M${shL[0]} ${shL[1]} L${shR[0]} ${shR[1]} L${hpR[0]} ${hpR[1]} L${hpL[0]} ${hpL[1]} Z" fill="${BODY}" stroke="${BODY}" stroke-width="6" stroke-linejoin="round"/>`+
  line([cx,ny+4],[cx,ny-2],BODY,8)+circ(hd,L.head,BODY)+
  poly([shR,aR.j,aR.e],BODY,6.5)+poly([shL,aL.j,aL.e],BODY,6.5)+dbEnd(aR.e)+dbEnd(aL.e);
 return{svg:s,J}}

/* end view from the feet, lying on a bench (dumbbell fly) */
function endView(p,o){const cx=120,cy=118,sw=22;
 const shR=[cx+sw,cy-4],shL=[cx-sw,cy-4];
 if(p.wa!=null){const w=at(shR[0],shR[1],p.wd,p.wa);p.wRx=w[0];p.wy=w[1]}
 const aR=ik(shR[0],shR[1],p.wRx,p.wy,L.ua,L.fa,o.bw),aL=ik(shL[0],shL[1],2*cx-p.wRx,p.wy,L.ua,L.fa,-o.bw);
 const J={shoulder:shR,elbow:aR.j,wrist:aR.e,back:[cx,cy],head:[cx,cy-20]};
 let s=rect(cx-26,cy+12,52,9,3)+line([cx,cy+21],[cx,o.floor],'#4a4a4a',5)+line([cx-22,o.floor],[cx+22,o.floor],'#4a4a4a',5)+
  circ([cx,cy-16],L.head,'#9a9a9a')+
  `<ellipse cx="${cx}" cy="${cy+2}" rx="${sw+3}" ry="11" fill="${BODY}"/>`+
  poly([shR,aR.j,aR.e],BODY,6.5)+poly([shL,aL.j,aL.e],BODY,6.5)+dbEnd(aR.e)+dbEnd(aL.e);
 return{svg:s,J}}

const EX={
fly:{title:'Розводка гантель',view:'Вигляд з боку ніг',draw:endView,o:{bw:1,floor:178},
 A:{wa:188,wd:51},B:{wa:102,wd:50},T:[.35,1.7,.35,1.2],
 cues:[{t:'Лікті трохи зігнуті, кут у ліктях не міняється',at:'elbow'},{t:'Опускай повільно дугою до розтягнення в грудях',at:'wrist'},{t:'Зводь гантелі над грудьми, ніби обіймаєш бочку',at:'wrist'},{t:'Лопатки зведені, поперек і сідниці на лаві',at:'back'}]},
pushup:{title:'Віджимання',view:'Вигляд збоку',draw:side,o:{bw:-1,bf:1,floor:160},
 A:{hx:127,hy:128,tor:244.7,wNx:80,wNy:160,fNx:192,fNy:159},B:{hx:120.8,hy:148,tor:261.2,wNx:80,wNy:160,fNx:192,fNy:159},T:[.3,1.5,.3,1.1],
 cues:[{t:'Тіло одна пряма лінія від п\'ят до голови',at:'hip'},{t:'Лікті під кутом близько 45° до корпусу',at:'elbow'},{t:'Опускайся, поки груди майже торкнуться підлоги',at:'shoulder'},{t:'Прес і сідниці напружені, таз не провисає',at:'back'}]},
bench:{title:'Жим штанги лежачи',view:'Вигляд збоку',draw:side,scene:o=>benchFlat(38,150,132,178),o:{bw:1,bf:-1,floor:178,equip:J=>plate(J.wrist,15)},
 A:{hx:124,hy:123,tor:270,hd:0,wNx:79,wNy:72,fNx:162,fNy:177},B:{hx:124,hy:123,tor:270,wNx:88,wNy:113,fNx:162,fNy:177},T:[.3,1.6,.35,1.1],
 cues:[{t:'Лопатки зведені й притиснуті до лави',at:'shoulder'},{t:'Опускай гриф до низу грудей',at:'wrist'},{t:'Лікті 45–60° від корпусу, не розводь у сторони',at:'elbow'},{t:'Ноги впираються в підлогу, сідниці на лаві',at:'knee'}]},
ohp:{title:'Жим штанги стоячи',view:'Вигляд збоку',draw:side,o:{bw:-1,bf:-1,floor:192,equip:J=>plate(J.wrist,13)},
 A:{hx:112,hy:120,tor:180,hd:0,wNx:127,wNy:62,fNx:110,fNy:192,fFx:118,fFy:192},B:{hx:112,hy:120,tor:180,hd:-4,wNx:114,wNy:15,fNx:110,fNy:192,fFx:118,fFy:192},T:[.35,1.2,.35,1.5],
 cues:[{t:'Прес і сідниці напружені, поперек не прогинай',at:'back'},{t:'Гриф іде вертикально, голову трохи назад',at:'head'},{t:'Вгорі руки прямі, гриф над маківкою',at:'wrist'},{t:'Опускай до ключиць під контролем',at:'shoulder'}]},
lat:{title:'Махи гантелями в сторони',view:'Вигляд спереду',draw:front,o:{bw:-1,floor:192},
 A:{cx:120,ny:66,hy:118,fRx:134,fLx:106,fy:192,wa:6,wd:52},B:{cx:120,ny:66,hy:118,fRx:134,fLx:106,fy:192,wa:90,wd:51},T:[.3,1.2,.35,1.8],
 cues:[{t:'Лікті трохи зігнуті, піднімай через сторони',at:'elbow'},{t:'До рівня плечей, не вище',at:'wrist'},{t:'Плечі опущені, не знизуй ними',at:'shoulder'},{t:'Опускай повільно, приблизно 2 секунди',at:'wrist'}]},
front:{title:'Махи штангою перед собою',view:'Вигляд збоку',draw:side,o:{bw:-1,bf:-1,floor:192,equip:J=>plate(J.wrist,12)},
 A:{hx:112,hy:120,tor:180,wa:8,wd:53,fNx:108,fNy:192,fFx:118,fFy:192},B:{hx:112,hy:120,tor:180,wa:92,wd:53,fNx:108,fNy:192,fFx:118,fFy:192},T:[.3,1.2,.35,1.7],
 cues:[{t:'Руки майже прямі, легкий згин у ліктях',at:'elbow'},{t:'Піднімай до рівня плечей',at:'wrist'},{t:'Корпус не розгойдуй, без ривка',at:'back'},{t:'Опускай під контролем',at:'wrist'}]},
bbrow:{title:'Тяга штанги в нахилі',view:'Вигляд збоку',draw:side,o:{bw:1,bf:-1,floor:192,equip:J=>plate(J.wrist,12)},
 A:{hx:98,hy:123,tor:128,hd:-14,wNx:142,wNy:138,fNx:116,fNy:192,fFx:120,fFy:192},B:{hx:98,hy:123,tor:128,hd:-14,wNx:118,wNy:116,fNx:116,fNy:192,fFx:120,fFy:192},T:[.3,1.1,.4,1.6],
 cues:[{t:'Спина рівна, нахил приблизно 45°',at:'back'},{t:'Тягни гриф до низу живота',at:'wrist'},{t:'Лікті йдуть назад уздовж корпусу',at:'elbow'},{t:'Вгорі зведи лопатки, опускай повільно',at:'shoulder'}]},
dbrow:{title:'Тяга гантелі в нахилі однією рукою',view:'Вигляд збоку',draw:side,scene:o=>benchFlat(40,170,154,192),o:{bw:1,bwF:1,bf:-1,bfF:-1,floor:192,equipUnderArm:true,equip:J=>dbSide(J.wrist,0)},
 A:{hx:86,hy:118,tor:98,hd:-8,wNx:141,wNy:164,wFx:144,wFy:154,fNx:104,fNy:192,fFx:52,fFy:153},B:{hx:86,hy:118,tor:98,hd:-8,wNx:112,wNy:128,wFx:144,wFy:154,fNx:104,fNy:192,fFx:52,fFy:153},T:[.3,1.1,.4,1.6],
 cues:[{t:'Спина рівна, майже паралельно підлозі',at:'back'},{t:'Тягни лікоть назад і вгору до пояса',at:'elbow'},{t:'Лікоть іде близько до корпусу',at:'elbow'},{t:'Не розвертай корпус, опускай повільно',at:'hip'}]}
};

function poseAt(d,tt){const T=d.T,tot=T[0]+T[1]+T[2]+T[3];let t=tt%tot,k;
 if(t<T[0])k=0;else if(t<T[0]+T[1])k=ease((t-T[0])/T[1]);else if(t<T[0]+T[1]+T[2])k=1;else k=1-ease((t-T[0]-T[1]-T[2])/T[3]);
 const p={};for(const n in d.A){const a=d.A[n],b=d.B[n]??a;p[n]=a+(b-a)*k}for(const n in d.B)if(!(n in p))p[n]=d.B[n];return p}
function frame(d,tt,cue){const p=poseAt(d,tt),r=d.draw(p,d.o);let s='';
 s+=line([0,d.o.floor+1.5],[240,d.o.floor+1.5],'#333',3);
 if(d.scene)s+=d.scene(d.o);
 if(d.trail)s+=`<polyline points="${d.trail}" fill="none" stroke="${O}" stroke-width="2" stroke-dasharray="3 5" opacity=".55"/>`;
 s+=r.svg;
 const j=cue&&cue.at&&r.J[cue.at];if(j){const pulse=6+3*(.5+.5*Math.sin(tt*5));s+=`<circle cx="${f1(j[0])}" cy="${f1(j[1])}" r="${f1(9+pulse)}" fill="none" stroke="${O}" stroke-width="2.5" opacity=".9"/>`}
 return s}
function prep(d){if(d.trail!==undefined)return;const tot=d.T.reduce((a,b)=>a+b,0),pts=[];
 for(let i=0;i<=40;i++){const r=d.draw(poseAt(d,d.T[0]+d.T[1]*i/40),d.o);pts.push(r.J.wrist)}
 d.trail=pts.map(q=>f1(q[0])+','+f1(q[1])).join(' ');d.tot=tot}

function norm(s){return String(s||'').toLowerCase().replace(/[ʼ'’`]/g,'').replace(/ё/g,'е')}
function match(name){const n=norm(name),h=w=>n.includes(w);
 if(h('розвод')||h('розвед')||h('развод'))return 'fly';
 if(h('віджим')||h('віджа')||h('отжим'))return 'pushup';
 if(h('жим')&&(h('лежа')||h('лежч')))return 'bench';
 if(h('жим')&&(h('стоя')||h('над голов')||h('армійськ')))return 'ohp';
 if((h('мах')||h('підйом'))&&(h('сторон')||h('розвод')))return 'lat';
 if((h('мах')||h('підйом'))&&(h('перед')||h('штанг')))return 'front';
 if(h('тяг')&&(h('одн')||h('гантел'))&&h('нахил'))return 'dbrow';
 if(h('тяг')&&h('штанг')&&h('нахил'))return 'bbrow';
 return ''}

const CUE_MS=3600;
function mount(box,id){const d=EX[id];if(!box||!d)return()=>{};prep(d);
 box.innerHTML=`<svg viewBox="0 0 240 200" class=anim-svg role=img aria-label="${d.title}"></svg><div class=anim-cap><span class=anim-n></span><span class=anim-t></span></div>`;
 const svg=box.querySelector('svg'),capN=box.querySelector('.anim-n'),capT=box.querySelector('.anim-t');let t0=null,ci=-1,raf=0,stopped=false;
 const step=now=>{if(stopped||!box.isConnected){stopped=true;return}if(t0===null)t0=now;const ms=now-t0;
  const c=Math.floor(ms/CUE_MS)%d.cues.length;if(c!==ci){ci=c;capN.textContent=(c+1)+'/'+d.cues.length;capT.textContent=d.cues[c].t}
  svg.innerHTML=frame(d,ms/1000,d.cues[c]);raf=requestAnimationFrame(step)};
 raf=requestAnimationFrame(step);
 return()=>{stopped=true;cancelAnimationFrame(raf)}}

window.FormaAnim={match,mount,title:id=>EX[id]&&EX[id].title,view:id=>EX[id]&&EX[id].view,ids:Object.keys(EX),_frame:(id,t,c)=>{const d=EX[id];prep(d);return frame(d,t,d.cues[c||0])},_EX:EX};
})();
