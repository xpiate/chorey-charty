{
const D=['mon','tue','wed','thu','fri','sat','sun'],DN=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],DS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const WEEKDAYS=D.slice(0,5),WEEKENDS=D.slice(5);
const SEED=[
 {name:'Make your bed'},
 {name:'Tidy bedroom',steps:['Dirty clothes in the hamper','Toys and books put away','Nothing left on the floor','Desk cleared and wiped','Bedroom trash emptied']},
 {name:'Feed the pet'}
];
/* backgrounds: [name, colour, complementary button colour, dark?] · sticker colours: [name, colour, shadow] · sticker shapes: [id, name]
   Both palettes: pastel red→violet + silver, then dark red→violet + gold (16 each, two rows of 8 in the picker). */
const BGS=[['Pastel red','#ffb3ad','#1d7a55'],['Pastel orange','#ffc99a','#2a5db0'],['Pastel yellow','#ffe27a','#5b3cc4'],['Pastel green','#b5e8a6','#b0306a'],['Pastel blue','#a9d6ff','#b8501a'],['Pastel indigo','#b9bff5','#7f5c00'],['Pastel violet','#dcc0f7','#3d7a1d'],['Silver','#cfd4dc','#2b3f6b'],
 ['Dark red','#a3262b','#7fe3c4',1],['Dark orange','#b8551a','#8fc8ff',1],['Dark yellow','#9c7a00','#cdb6ff',1],['Dark green','#22693a','#ff9fc8',1],['Dark blue','#1f5aa6','#ffb27a',1],['Dark indigo','#33368f','#ffd96a',1],['Dark violet','#6b2c91','#c4ec8a',1],['Gold','#e0b43a','#3b3a9e']];
const PAL=[['Pastel red','#ff9a94','#c4544e'],['Pastel orange','#ffbe85','#c97a32'],['Pastel yellow','#ffe066','#c9a21a'],['Pastel green','#9edc8c','#4f9a3c'],['Pastel blue','#94c8ff','#4a83c4'],['Pastel indigo','#a8adf0','#5a5fb8'],['Pastel violet','#d2adf5','#8a5cb8'],['Silver','#b8bec8','#6f7580'],
 ['Dark red','#c62828','#7a1515'],['Dark orange','#e06a10','#8f3f05'],['Dark yellow','#e8b10c','#9a7300'],['Dark green','#2e8b45','#1a5229'],['Dark blue','#1f63c4','#123c7a'],['Dark indigo','#3f3fb0','#25256e'],['Dark violet','#8a3fc4','#55237d'],['Gold','#d4a017','#8a6608']];
// charts saved with the old 8-colour palettes move to the closest new colour
const OLD_BG=[2,4,3,0,6,1,4,7],OLD_COL=[8,12,14,8,9,11,15,11];
const SHP=[['star','Stars'],['heart','Hearts'],['flower','Flowers'],['paw','Paw prints'],['moon','Moons'],['bolt','Lightning'],['crown','Crowns'],['smile','Smiley faces'],['sun','Suns'],['rocket','Rockets'],['frog','Frogs'],['unicorn','Unicorns'],['butterfly','Butterflies'],['racecar','Race cars'],['tree','Trees'],['strawberry','Strawberries']];
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-3);
const mk=(o,i)=>({id:uid(),name:o.name,order:i,days:(o.days||D).slice(),steps:(o.steps||[]).map(t=>({id:uid(),t})),done:{}});
const clone=o=>JSON.parse(JSON.stringify(o));
const inRange=(v,n,d)=>Number.isInteger(v)&&v>=0&&v<n?v:d;
// chores saved before weekends existed have no days, so they stay Monday to Friday
const normDays=v=>{if(!Array.isArray(v))return WEEKDAYS.slice();const ds=D.filter(d=>v.includes(d));return ds.length?ds:WEEKDAYS.slice()};
const normC=c=>({id:String(c.id||uid()),name:String(c.name||'Untitled chore'),order:+c.order||0,days:normDays(c.days),
 steps:Array.isArray(c.steps)?c.steps.filter(s=>s&&s.id).map(s=>({id:String(s.id),t:String(s.t||'')})):[],
 done:Object.fromEntries(D.map(d=>[d,Array.isArray(c.done&&c.done[d])?c.done[d].map(String):[]]))});
const done=(c,d)=>(c.done[d]||(c.done[d]=[]));
const prog=(c,d)=>{const v=done(c,d);if(!c.steps.length)return{n:v.includes('*')?1:0,t:1};return{n:c.steps.filter(s=>v.includes(s.id)).length,t:c.steps.length}};
const full=(c,d)=>{const p=prog(c,d);return p.n===p.t};
const on=(c,d)=>c.days.includes(d);                              // is this chore scheduled that day?
const due=(sh,d)=>sh.chores.filter(c=>on(c,d));
const count=sh=>sh.chores.reduce((s,c)=>s+c.days.filter(d=>full(c,d)).length,0);
const total=sh=>sh.chores.reduce((s,c)=>s+c.days.length,0);
const ticked=sh=>sh.chores.some(c=>D.some(d=>done(c,d).length))||D.some(d=>sh.jars&&sh.jars[d]>0);

/* weeks: each chart remembers the Monday of the week it shows (local dates, "2026-12-7") */
let now,today,mon,WK,dayKey='';                            // today = 0 Monday … 6 Sunday
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const k2d=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const d2k=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
const validK=k=>typeof k==='string'&&/^\d{4}-\d{1,2}-\d{1,2}$/.test(k)&&!isNaN(k2d(k));
// read the clock again; true when the date has changed since last time (the app was left open overnight)
function setToday(){now=new Date();const k=d2k(now);if(k===dayKey)return false;dayKey=k;today=(now.getDay()+6)%7;mon=addD(now,-today);WK=d2k(mon);return true}
setToday();
const fmt=(d,o)=>d.toLocaleDateString(undefined,o);
const weekLabel=k=>{const a=k2d(k),b=addD(a,6);return fmt(a,{month:'long',day:'numeric'})+' – '+fmt(b,b.getMonth()===a.getMonth()?{day:'numeric'}:{month:'long',day:'numeric'})};
const stale=sh=>k2d(sh.weekOf)<mon;                       // the chart's week is over
const nextWeek=sh=>stale(sh)?WK:d2k(addD(k2d(sh.weekOf),7)); // where Clear week moves a chart
let tcol=-1;                                               // today's column, only when the chart shows this week
const dayLabel=d=>fmt(d,{weekday:'long',month:'long',day:'numeric'});

/* state, saved on this device */
const KEY='chorechart.v2';
let state=null,canSave=true;
const unused=(k,n)=>{const used=state?state.sheets.map(s=>k==='col8'?s.col-8:s[k]):[];for(let i=0;i<n;i++)if(!used.includes(i))return i;return used.length%n};
const newSheet=()=>({id:uid(),name:'',col:8+unused('col8',8),bg:unused('bg',8),shape:'star',weekOf:WK,chores:[]});
const fresh=()=>({v:2,active:0,pal2:true,sheets:[{id:uid(),name:'',col:8,bg:2,shape:'star',weekOf:WK,chores:SEED.map(mk)},{id:uid(),name:'',col:14,bg:4,shape:'heart',weekOf:WK,chores:SEED.map(mk)}]});
function normState(s){
 if(!s||!Array.isArray(s.sheets)||!s.sheets.length)return null;
 const sheets=s.sheets.slice(0,40).map((sh,i)=>({id:String(sh.id||uid()),name:String(sh.name||''),
  col:inRange(s.pal2?sh.col:OLD_COL[sh.col],PAL.length,8),bg:inRange(s.pal2?sh.bg:OLD_BG[sh.bg],BGS.length,i%8),
  shape:SHP.some(x=>x[0]===sh.shape)?sh.shape:'star',
  weekOf:validK(sh.weekOf)?sh.weekOf:validK(s.week)?s.week:WK,
  jars:Object.fromEntries(D.map(d=>[d,inRange(sh.jars&&sh.jars[d],4,0)])),
  chores:Array.isArray(sh.chores)?sh.chores.filter(Boolean).map(normC):[]}));
 return{v:2,active:inRange(s.active,sheets.length,0),dismissed:String(s.dismissed||''),pal2:true,view:s.view==='today'?'today':'week',days7:!!s.days7,sheets};
}
try{state=normState(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){canSave=false}
if(!state)state=fresh();
// weekends used to count as the coming week; now Saturday and Sunday belong to this one, so bring
// back charts that were moved ahead over the weekend and have no stickers yet (once)
if(!state.days7){state.sheets.forEach(sh=>{if(sh.weekOf===d2k(addD(mon,7))&&!ticked(sh))sh.weekOf=WK});state.days7=true}
let st=0;
function save(now){clearTimeout(st);const w=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));canSave=true}catch(e){canSave=false;toast('Couldn’t save on this device — storage may be full or blocked.')}};now?w():st=setTimeout(w,250)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)save(true)});
window.addEventListener('pagehide',()=>save(true));
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
const S=()=>state.sheets[state.active];
/* good attitude jars: one per day, 3 taps of glitter fill it and earn that day's behavior bonus */
const JAR=3;
const jarN=(sh,d)=>(sh.jars&&sh.jars[d])||0;
const bonuses=sh=>D.filter(d=>jarN(sh,d)>=JAR).length;
let jarPop=null;
const GL=[[12,44,'#fff'],[19,41,'a'],[27,44,'#c58cff'],[15,37,'#ff8fc7'],[24,36,'#fff'],[30,39,'a'],[10,33,'#c58cff'],[20,30,'#fff'],[28,31,'#ff8fc7'],[14,26,'a'],[24,24,'#fff'],[18,20,'#c58cff'],[29,22,'#fff']];
function jarSvg(n){
 const h=[0,11,21,31][Math.min(n,JAR)],top=46.5-h;
 return `<svg viewBox="0 0 40 50" aria-hidden="true">
<rect x="11" y="2" width="18" height="7" rx="2.5" class="lid"/>
<path class="glass" d="M10 9h20v3c4 2 5 5 5 9v20a7 7 0 0 1-7 7H12a7 7 0 0 1-7-7V21c0-4 1-7 5-9z"/>
${h?`<rect class="gl" x="6.5" y="${top}" width="27" height="${h}" rx="6"/>`+GL.filter(g=>g[1]>top+2).map(g=>`<circle cx="${g[0]}" cy="${g[1]}" r="1.3" fill="${g[2]==='a'?'var(--accent)':g[2]}"/>`).join(''):''}
<path class="hi" d="M10 22v12"/>
<path class="rim" d="M10 9h20v3c4 2 5 5 5 9v20a7 7 0 0 1-7 7H12a7 7 0 0 1-7-7V21c0-4 1-7 5-9z"/>
${n>=JAR?'<path class="shine" d="M35 1l1.3 3.2 3.2 1.3-3.2 1.3L35 10l-1.3-3.2-3.2-1.3 3.2-1.3z"/><path class="shine s2" d="M4 11l.9 2.1 2.1.9-2.1.9L4 17l-.9-2.1L1 14l2.1-.9z"/>':''}</svg>`;
}
function jarBtn(sh,d,i,cls){
 const n=jarN(sh,d),lab=`Good attitude jar, ${DN[i]}: ${n>=JAR?'full — behavior bonus earned':n+' of '+JAR+' glitter. Tap to add glitter'}`;
 return `<button class="jar${cls||''}${n>=JAR?' full':''}${jarPop===d?' pop':''}" data-jar="${d}" aria-label="${lab}">${jarSvg(n)}</button>`;
}
const label=(sh,i)=>sh.name.trim()||`Chart ${i+1}`;
const byId=id=>S().chores.find(c=>c.id===id);
const shapeName=sh=>SHP.find(x=>x[0]===sh.shape)[1];

/* rendering */
const sticker=sh=>`<svg class="st" aria-hidden="true"><use href="#sh-${sh.shape}"/></svg>`;
const ring=p=>`<svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle class="trk" cx="18" cy="18" r="15"/><circle class="bar" cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="${Math.round(p.n/p.t*100)} 100" transform="rotate(-90 18 18)"/></svg><b>${p.n}/${p.t}</b>`;
function cell(sh,c,d,i){
 if(!on(c,d))return `<td class="${i===tcol?'tod':''}"><span class="off" role="img" aria-label="${esc(c.name)}, ${DN[i]}: day off">—</span></td>`;
 const p=prog(c,d),f=p.n===p.t,lab=`${c.name}, ${DN[i]}: ${c.steps.length?p.n+' of '+p.t+' steps':f?'done':'not done'}`;
 const inner=f?sticker(sh):!c.steps.length?'':p.n?ring(p):`<b class="z">0/${p.t}</b>`;
 const fresh=popNext&&popNext.c===c.id&&popNext.d===d;
 return `<td class="${i===tcol?'tod':''}"><button class="tick${f?' on':''}${f&&fresh?' pop':''}" data-c="${esc(c.id)}" data-d="${d}" aria-label="${esc(lab)}"${c.steps.length?' aria-haspopup="dialog"':` aria-pressed="${f}"`}>${inner}</button></td>`;
}
function applyTheme(sh){
 const b=document.body.style;
 const bg=BGS[sh.bg];b.setProperty('--bgL',bg[1]);b.setProperty('--btnc',bg[2]);
 b.setProperty('--pg',bg[3]?'#fff8ec':'#1d1a16');b.setProperty('--btnt',bg[3]?'#1d1a16':'#fff');b.setProperty('--btnd',bg[3]?'#1d1a16':bg[2]);
 b.setProperty('--acc',PAL[sh.col][1]);b.setProperty('--shL',PAL[sh.col][2]);
 const dark=matchMedia('(prefers-color-scheme: dark)').matches;
 document.querySelector('meta[name=theme-color]').content=dark?'#141210':'#efe9dd';
}
// the day a tab counts: today on this week's chart, Sunday on a past week, Monday on a week not started
const tallyDay=sh=>sh.weekOf===WK?today:stale(sh)?6:0;
function renderTabs(){
 $('#tabs').innerHTML=state.sheets.map((sh,i)=>{
  const st=`--tbL:${BGS[sh.bg][1]};--tbI:${BGS[sh.bg][3]?'#fff8ec':'#1d1a16'}`,td=tallyDay(sh),dd=due(sh,D[td]),n=dd.filter(c=>full(c,D[td])).length,tally=`<small aria-label="${n} of ${dd.length} chores done ${DN[td]}">${n}/${dd.length}</small>`,ic=`<svg aria-hidden="true" style="fill:${PAL[sh.col][1]}"><use href="#sh-${sh.shape}"/></svg>`;
  return i===state.active
   ?`<div class="tab" role="tab" aria-selected="true" aria-controls="page" data-t="${i}" style="${st}">${ic}<input class="tabname" id="nm" type="text" value="${esc(sh.name)}" placeholder="Name" maxlength="30" autocomplete="off" enterkeyhint="done" aria-label="Name on this chart">${tally}</div>`
   :`<button class="tab" role="tab" aria-selected="false" aria-controls="page" data-t="${i}" style="${st}">${ic}<span>${esc(label(sh,i))}</span>${tally}</button>`;
 }).join('')+'<button class="tab add" id="addp">+ Add Person</button>';
}
function render(){
 let moved=false;state.sheets.forEach(s=>{if(stale(s)&&!ticked(s)){s.weekOf=WK;moved=true}});if(moved)save();
 const sh=S(),ch=sh.chores.sort((a,b)=>a.order-b.order),m0=k2d(sh.weekOf);
 tcol=sh.weekOf===WK?today:-1;
 $('#wk').textContent='Week Of '+weekLabel(sh.weekOf);
 applyTheme(sh);
 $('#rm').hidden=state.sheets.length<2;
 document.title=sh.name.trim()?sh.name.trim()+'’s chores':'Chorey Charty';
 renderTabs();
 $('#hr').innerHTML='<th class="chore" scope="col">Chore</th>'+D.map((d,i)=>`<th scope="col" class="${i===tcol?'tod':''}">${DS[i]} ${addD(m0,i).getDate()}<small>${due(sh,d).length?due(sh,d).filter(c=>full(c,d)).length+'/'+due(sh,d).length:'–'}</small></th>`).join('');
 const src=state.sheets.map((s,i)=>[s,i]).filter(([s,i])=>i!==state.active&&s.chores.length);
 $('#tb').innerHTML=ch.length?ch.map(c=>`<tr data-r="${esc(c.id)}"><th class="chore" scope="row"><div class="cr"><button class="grip" data-g="${esc(c.id)}" aria-label="Move ${esc(c.name)} (drag, or use the up and down arrow keys)" title="Drag to reorder"><svg viewBox="0 0 12 22" aria-hidden="true"><circle cx="3" cy="4" r="2"/><circle cx="9" cy="4" r="2"/><circle cx="3" cy="11" r="2"/><circle cx="9" cy="11" r="2"/><circle cx="3" cy="18" r="2"/><circle cx="9" cy="18" r="2"/></svg></button><button class="name" data-e="${esc(c.id)}"><span>${esc(c.name)}</span>${c.steps.length?`<small>☰ ${c.steps.length}-step checklist</small>`:''}</button></div></th>${D.map((d,i)=>cell(sh,c,d,i)).join('')}</tr>`).join('')
  +`<tr class="jarrow"><th class="chore" scope="row"><div class="jarlbl"><b>Good Attitude</b><small>${bonuses(sh)?`${bonuses(sh)} behavior bonus${bonuses(sh)>1?'es':''} this week`:`${JAR} glitter taps fill a jar`}</small></div></th>${D.map((d,i)=>`<td class="${i===tcol?'tod':''}">${jarBtn(sh,d,i)}</td>`).join('')}</tr>`
  +'<tr class="addrow"><td colspan="8"><button data-new>+ Add A Chore</button></td></tr>'
  :`<tr><td colspan="8" class="empty"><p>No chores on this chart yet.</p><div class="tools" style="justify-content:center">${src.map(([s,i])=>`<button class="btn pri" data-copy="${i}">Copy ${esc(label(s,i))}’s Chores</button>`).join('')}<button class="btn${src.length?'':' pri'}" id="seed">Add 3 Starter Chores</button><button class="btn" data-new>+ Add Your Own</button></div></td></tr>`;
 const tot=total(sh),n=count(sh);
 renderToday(sh);
 $('#pl').textContent=`${shapeName(sh)} This Week`;
 $('#pt').textContent=`${n} of ${tot}`;$('#pb').style.width=(tot?n/tot*100:0)+'%';
 const old=state.dismissed!==WK&&state.sheets.some(s=>stale(s)&&ticked(s));
 $('#ban').innerHTML=old?'<div class="banner"><span>It’s a new week! Clear last week’s stickers?</span><div class="tools"><button class="btn" id="bnK">Keep Them</button><button class="btn pri" id="bnY">Clear Last Week’s</button></div></div>':'';
}
/* Today view: just today's chores, as big cards */
function tcard(sh,c,d){
 const i=D.indexOf(d),p=prog(c,d),f=p.n===p.t,lab=`${c.name}, ${DN[i]}: ${c.steps.length?p.n+' of '+p.t+' steps':f?'done':'not done'}`;
 const inner=f?sticker(sh):!c.steps.length?'':p.n?ring(p):`<b class="z">0/${p.t}</b>`,fresh=popNext&&popNext.c===c.id&&popNext.d===d;
 const sub=c.steps.length?`☰ ${p.n} of ${p.t} steps`:f?'Done!':'Tap when it’s done';
 return `<button class="tcard${f?' on':''}${f&&fresh?' pop':''}" data-c="${esc(c.id)}" data-d="${d}" aria-label="${esc(lab)}"${c.steps.length?' aria-haspopup="dialog"':` aria-pressed="${f}"`}><span class="tbx">${inner}</span><span class="tnm"><b>${esc(c.name)}</b><small>${sub}</small></span></button>`;
}
function renderToday(sh){
 const tv=state.view==='today';
 $('#wv').hidden=tv;$('#tv').hidden=!tv;
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===state.view)));
 $('#hint').textContent=tv?'Tap a chore when it’s done. Chores with a checklist open their steps. Switch to Week to see every day or edit chores.':'Tap a day to tick it off. A dash means a day off for that chore. Chores with a checklist open their steps and earn a sticker when every step is done. Tap a chore’s name to edit it.';
 if(!tv)return;
 if(sh.weekOf!==WK){
  $('#tv').innerHTML=`<div class="tnote"><b>This chart is on the week of ${weekLabel(sh.weekOf)}.</b><p>${stale(sh)?'Use Clear Week below to start this week.':'It starts on '+dayLabel(k2d(sh.weekOf))+'.'}</p><button class="btn" data-view="week">Show The Week</button></div>`;return}
 const d=D[today],list=due(sh,d).sort((a,b)=>a.order-b.order),n=list.filter(c=>full(c,d)).length;
 $('#tv').innerHTML=`<div class="tvh"><b>${dayLabel(now)}</b><span>${list.length?`${n} of ${list.length} done`:''}</span></div>`
  +(list.length?`<div class="tlist">${list.map(c=>tcard(sh,c,d)).join('')}</div>`:`<div class="tnote"><b>Nothing on this chart today.</b><p>Enjoy the day!</p></div>`)
  +(j=>`<div class="jcard${j>=JAR?' on':''}">${jarBtn(sh,d,today,' big')}<span class="tnm"><b>Good Attitude Jar</b><small>${j>=JAR?'Behavior bonus earned!':`Tap the jar to add glitter — ${j} of ${JAR}`}</small></span></div>`)(jarN(sh,d))
  +'<button class="tadd" data-new>+ Add A Chore</button>';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>applyTheme(S()));
const dusty=$('#dusty');
function cheer(){dusty.classList.remove('hop');void dusty.offsetWidth;dusty.classList.add('hop')}
dusty.addEventListener('animationend',()=>dusty.classList.remove('hop'));
dusty.addEventListener('click',cheer);
$('#tabs').addEventListener('input',e=>{if(e.target.id!=='nm')return;S().name=e.target.value;document.title=e.target.value.trim()?e.target.value.trim()+'’s chores':'Chorey Charty';save()});
$('#tabs').addEventListener('keydown',e=>{if(e.target.id==='nm'&&e.key==='Enter')e.target.blur()});

/* step checklist dialog */
let cur=null;
function openSteps(id,d){cur={id,d};drawSteps();$('#ds').showModal()}
function drawSteps(){
 const c=byId(cur.id);if(!c){$('#ds').close();return}
 const i=D.indexOf(cur.d),v=done(c,cur.d),p=prog(c,cur.d);
 $('#dsT').textContent=c.name;$('#dsS').textContent=`${DN[i]} · ${p.n} of ${p.t} done${p.n===p.t?' — sticker earned!':''}`;
 $('#dsL').innerHTML=c.steps.map(s=>`<label class="chk${v.includes(s.id)?' ok':''}"><input type="checkbox" data-s="${esc(s.id)}"${v.includes(s.id)?' checked':''}><span>${esc(s.t)}</span></label>`).join('');
}
let popNext=null;
const dayDone=(sh,d)=>due(sh,d).length>0&&due(sh,d).every(c=>full(c,d));
// a week can start mid-week: it counts from the first day with any ticks, so leaving the days before that
// empty (say, starting on a Thursday) still earns the finale once every day from then on is done
const startDay=sh=>D.findIndex(d=>sh.chores.some(c=>on(c,d)&&done(c,d).length));
const weekDone=sh=>{const s=startDay(sh);if(s<0)return false;const rest=D.slice(s);return rest.some(d=>due(sh,d).length)&&rest.every(d=>!due(sh,d).length||dayDone(sh,d))};
function changed(c,d,fn){
 const was=full(c,d),wasDay=dayDone(S(),d),wasWeek=weekDone(S());fn();if(!was&&full(c,d)){cheer();popNext={c:c.id,d}}save();render();popNext=null;
 if(!wasWeek&&weekDone(S()))finale();
 else if(!wasDay&&dayDone(S(),d))celebrate(d);
}
/* the big show when every sticker of the week is filled */
function finale(){
 const sh=S(),wait=$('#ds').open;
 if(wait)setTimeout(()=>$('#ds').close(),350);
 setTimeout(()=>{party(sh);if(!calm())fireworks(true)},wait?380:60);
}
function party(sh){
 const who=sh.name.trim(),el=document.createElement('div');el.className='party';el.setAttribute('role','status');
 el.innerHTML=`<svg aria-hidden="true" style="fill:${PAL[sh.col][1]}"><use href="#sh-${sh.shape}"/></svg><b>Whole Week Done!</b><span>${(s=>who?`${esc(who)} filled every day${s>0?' from '+DN[s]+' on':''} with ${esc(shapeName(sh).toLowerCase())}.`:s>0?`Every chore, every day from ${DN[s]} on.`:'Every chore, every day.')(startDay(sh))}</span>`;
 document.body.append(el);cheer();setTimeout(cheer,700);setTimeout(cheer,1400);
 setTimeout(()=>el.classList.add('out'),4200);setTimeout(()=>el.remove(),4800);
}
/* fireworks when the last chore of a day is done */
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function celebrate(d){
 const sh=S(),who=sh.name.trim();
 toast(`Every ${DN[D.indexOf(d)]} chore done${who?` — way to go, ${who}`:''}!`);
 if($('#ds').open)setTimeout(()=>$('#ds').close(),350);
 if(!calm())setTimeout(fireworks,$('#ds').open?380:60);
}
function fireworks(big){
 const cv=document.createElement('canvas');cv.className='fw';cv.setAttribute('aria-hidden','true');document.body.append(cv);
 const dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;
 const g=cv.getContext('2d');g.scale(dpr,dpr);
 const cols=[PAL[S().col][1],'#e0457b','#9b51e0','#12a4a4','#2f7de1','#f28c1b','#3aa655'];
 const rockets=[],parts=[],t0=performance.now();let last=t0;
 const R=big?24:8,gap=big?150:230;
 for(let k=0;k<R;k++)rockets.push({at:k*gap+Math.random()*120,x:W*(.08+Math.random()*.84),y:H+10,ty:H*(.08+Math.random()*(big?.4:.32)),c:cols[(k+(big?Math.floor(Math.random()*7):0))%cols.length],done:false});
 const N=big?100:64,SP=big?5.6:4.2,RAD=big?3.8:3.2,FADE=big?.0095:.0115;
 const burst=r=>{for(let j=0;j<N;j++){const a=j/N*Math.PI*2+Math.random()*.1,s=1.8+Math.random()*SP;parts.push({x:r.x,y:r.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,c:Math.random()<.1?'#fff':r.c})}
  if(big){const c2=cols[Math.floor(Math.random()*cols.length)];for(let j=0;j<30;j++){const a=j/30*Math.PI*2,s=1.2+Math.random()*1.4;parts.push({x:r.x,y:r.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.9,c:c2})}}};
 function frame(now){
  const t=now-t0,k=Math.min(3,(now-last)/16.7);last=now;g.clearRect(0,0,W,H);
  for(const r of rockets){if(r.done||t<r.at)continue;r.y-=((r.y-r.ty)*.09+2.5)*k;
   g.fillStyle=r.c;g.globalAlpha=.35;g.fillRect(r.x-1,r.y,2,18);g.globalAlpha=1;g.beginPath();g.arc(r.x,r.y,3,0,7);g.fill();
   if(r.y-r.ty<5){r.done=true;burst(r)}}
  for(const p of parts){p.vy+=.06*k;p.vx*=.985;p.vy*=.985;p.x+=p.vx*k;p.y+=p.vy*k;p.life-=FADE*k;
   if(p.life>0){g.globalAlpha=p.life;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,RAD,0,7);g.fill()}}
  g.globalAlpha=1;
  if(rockets.some(r=>!r.done)||parts.some(p=>p.life>0))requestAnimationFrame(frame);else cv.remove();
 }
 requestAnimationFrame(frame);
}
$('#dsL').addEventListener('change',e=>{
 const s=e.target.dataset.s,c=byId(cur.id);if(!s||!c)return;
 changed(c,cur.d,()=>{const v=done(c,cur.d).filter(x=>x!==s);if(e.target.checked)v.push(s);c.done[cur.d]=v});drawSteps();
});
const setAll=on=>{const c=byId(cur.id);if(!c)return;changed(c,cur.d,()=>{c.done[cur.d]=on?c.steps.map(s=>s.id):[]});drawSteps()};
$('#dsA').onclick=()=>setAll(true);$('#dsN').onclick=()=>setAll(false);$('#dsX').onclick=()=>$('#ds').close();

/* edit chore dialog */
let edit=null,confirmDel=false;
const srow=s=>`<div class="srow" data-sid="${esc(s.id||'')}"><input type="text" value="${esc(s.t||'')}" placeholder="Step" maxlength="80" aria-label="Step"><button type="button" class="x" aria-label="Remove step">×</button></div>`;
function openEdit(id){
 const c=id?byId(id):null;edit=id||null;confirmDel=false;
 $('#deT').textContent=c?'Edit Chore':'New Chore';$('#eN').value=c?c.name:'';
 $('#eS').innerHTML=(c?c.steps:[]).map(srow).join('');
 drawDays(c?c.days:D);
 $('#eD').hidden=!c;$('#eU').hidden=!c||S().chores[0]===c;$('#eD').textContent='Delete';
 $('#eBl').hidden=!!c||state.sheets.length<2;$('#eB').checked=false;
 $('#eBt').textContent=state.sheets.length===2?`Also add to ${label(state.sheets[1-state.active],1-state.active)}’s chart`:'Also add to everyone else’s chart';
 $('#de').showModal();
}
/* which days a chore happens */
function drawDays(days){
 $('#eW').innerHTML=D.map((d,i)=>`<button type="button" class="dchip" data-day="${d}" aria-pressed="${days.includes(d)}" aria-label="${DN[i]}">${DS[i]}</button>`).join('');
 $('#eWm').hidden=true;
}
const pickedDays=()=>[...$('#eW').querySelectorAll('[aria-pressed=true]')].map(b=>b.dataset.day);
$('#eW').addEventListener('click',e=>{const b=e.target.closest('.dchip');if(b){b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));$('#eWm').hidden=true}});
$('#eQ').addEventListener('click',e=>{const q=e.target.closest('[data-q]');if(!q)return;drawDays({all:D,wk:WEEKDAYS,we:WEEKENDS}[q.dataset.q])});
$('#eA').onclick=()=>{$('#eS').insertAdjacentHTML('beforeend',srow({}));$('#eS').lastElementChild.querySelector('input').focus()};
$('#eS').addEventListener('click',e=>{if(e.target.classList.contains('x'))e.target.parentElement.remove()});
$('#eC').onclick=()=>$('#de').close();
$('#eD').onclick=()=>{if(!confirmDel){confirmDel=true;$('#eD').textContent='Really Delete?';return}
 $('#de').close();const sh=S(),i=sh.chores.findIndex(c=>c.id===edit),gone=sh.chores[i];sh.chores.splice(i,1);save();render();
 toast(`Deleted “${gone.name}”`,()=>{sh.chores.push(gone);save();render()})};
$('#eU').onclick=()=>{const ch=S().chores,i=ch.findIndex(c=>c.id===edit);if(i<1)return;ch.forEach((c,k)=>c.order=k);ch[i-1].order=i;ch[i].order=i-1;save();render();$('#eU').hidden=S().chores[0].id===edit};
const top=sh=>sh.chores.reduce((m,x)=>Math.max(m,x.order),-1)+1;
$('#fe').addEventListener('submit',e=>{
 e.preventDefault();const name=$('#eN').value.trim();if(!name)return;
 const days=pickedDays();if(!days.length){$('#eWm').hidden=false;$('#eW').querySelector('button').focus();return}
 const steps=[...$('#eS').children].map(r=>({id:r.dataset.sid||uid(),t:r.querySelector('input').value.trim()})).filter(s=>s.t);
 let c=edit&&byId(edit);
 if(!c){c=mk({name},top(S()));S().chores.push(c);
  if($('#eB').checked)state.sheets.forEach((o,i)=>{if(i!==state.active)o.chores.push({...mk({name,days},top(o)),steps:steps.map(s=>({id:uid(),t:s.t}))})})}
 c.name=name;c.steps=steps;c.days=days;
 const keep=new Set(steps.length?steps.map(s=>s.id):['*']);for(const d of D)c.done[d]=on(c,d)?done(c,d).filter(x=>keep.has(x)):[];
 save();$('#de').close();render();
});

/* colors & stickers dialog */
function drawKit(){
 const sh=S();
 $('#dkT').textContent=`${label(sh,state.active)}’s Colors & Stickers`;
 $('#pvU').setAttribute('href','#sh-'+sh.shape);$('#pvN').textContent=shapeName(sh);
 $('#kB').innerHTML=BGS.map((b,i)=>`<button class="sw" data-kb="${i}" aria-pressed="${i===sh.bg}" aria-label="${b[0]} background" style="background:${b[1]}"></button>`).join('');
 $('#kS').innerHTML=SHP.map(([id,nm])=>`<button class="sw" data-ks="${id}" aria-pressed="${id===sh.shape}" aria-label="${nm}"><svg aria-hidden="true"><use href="#sh-${id}"/></svg></button>`).join('');
 $('#kC').innerHTML=PAL.map((p,i)=>`<button class="sw" data-kc="${i}" aria-pressed="${i===sh.col}" aria-label="${p[0]} stickers" style="background:${p[1]}"></button>`).join('');
}
/* drag to reorder: grab the dots at the start of a row (arrow keys work too) */
let drag=null;
const rowsNow=()=>[...$('#tb').querySelectorAll('tr[data-r]')];
function saveOrder(focusId){
 const ids=rowsNow().map(r=>r.dataset.r);S().chores.forEach(c=>c.order=ids.indexOf(c.id));save();render();
 if(focusId){const g=[...document.querySelectorAll('.grip')].find(x=>x.dataset.g===focusId);if(g)g.focus()}
}
$('#tb').addEventListener('pointerdown',e=>{
 const g=e.target.closest('.grip');if(!g||e.button>0)return;
 e.preventDefault();g.setPointerCapture(e.pointerId);
 drag={tr:g.closest('tr'),moved:false,y:e.clientY};drag.tr.classList.add('drag');document.body.classList.add('dragging');
});
$('#tb').addEventListener('pointermove',e=>{
 if(!drag)return;drag.y=e.clientY;
 const rows=rowsNow(),me=rows.indexOf(drag.tr);
 for(let k=0;k<rows.length;k++){
  if(k===me)continue;const b=rows[k].getBoundingClientRect(),mid=b.top+b.height/2;
  if(k>me&&e.clientY>mid&&e.clientY<b.bottom+40){rows[k].after(drag.tr);drag.moved=true;break}
  if(k<me&&e.clientY<mid&&e.clientY>b.top-40){rows[k].before(drag.tr);drag.moved=true;break}
 }
});
(function edgeScroll(){requestAnimationFrame(edgeScroll);if(!drag)return;const m=70;
 if(drag.y<m)scrollBy(0,-8);else if(drag.y>innerHeight-m)scrollBy(0,8)})();
function endDrag(){if(!drag)return;const{tr,moved}=drag;drag=null;tr.classList.remove('drag');document.body.classList.remove('dragging');if(moved){saveOrder();cheer()}}
$('#tb').addEventListener('pointerup',endDrag);$('#tb').addEventListener('pointercancel',endDrag);
$('#tb').addEventListener('keydown',e=>{
 const g=e.target.closest('.grip');if(!g||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;e.preventDefault();
 const tr=g.closest('tr'),rows=rowsNow(),i=rows.indexOf(tr),j2=e.key==='ArrowUp'?i-1:i+1;if(j2<0||j2>=rows.length)return;
 if(j2<i)rows[j2].before(tr);else rows[j2].after(tr);saveOrder(g.dataset.g);
});

$('#cz').onclick=()=>{drawKit();$('#dk').showModal()};
$('#dkX').onclick=()=>$('#dk').close();
$('#dk').addEventListener('click',e=>{
 const b=e.target.closest('.sw');if(!b)return;const sh=S();
 if(b.dataset.kb)sh.bg=+b.dataset.kb;if(b.dataset.ks)sh.shape=b.dataset.ks;if(b.dataset.kc)sh.col=+b.dataset.kc;
 save();render();drawKit();
});

/* clicks */
document.addEventListener('click',e=>{
 const t=e.target.closest('.tick:not(.preview .tick),.tcard,[data-jar],.name,.tab,[data-new],[data-copy],[data-view],#seed,#bnK,#bnY');if(!t)return;
 if(t.dataset.jar){addGlitter(t.dataset.jar,t);return}
 if(t.dataset.view){state.view=t.dataset.view;save();render();return}
 if(t.id==='addp'){state.sheets.push(newSheet());state.active=state.sheets.length-1;save();render();
  $('#tabs').scrollLeft=$('#tabs').scrollWidth;$('#nm').focus();return}
 if(t.id==='seed'){S().chores=SEED.map(mk);save();render();return}
 if(t.dataset.copy){const o=state.sheets[+t.dataset.copy];if(o){S().chores=o.chores.map(c=>({...mk({name:c.name,days:c.days},c.order),steps:c.steps.map(s=>({id:uid(),t:s.t}))}));save();render()}return}
 if(t.id==='bnK'){state.dismissed=WK;save();render();return}
 if(t.id==='bnY'){clearWeek(state.sheets.map((s,i)=>stale(s)?i:-1).filter(i=>i>=0));return}
 if(t.dataset.t){if(+t.dataset.t===state.active){if(e.target.id!=='nm')$('#nm').focus();return}state.active=+t.dataset.t;save();render();return}
 if(t.hasAttribute('data-new')){openEdit(null);return}
 if(t.dataset.e){openEdit(t.dataset.e);return}
 const c=byId(t.dataset.c),d=t.dataset.d;if(!c)return;
 if(c.steps.length){openSteps(c.id,d);return}
 changed(c,d,()=>{c.done[d]=done(c,d).includes('*')?[]:['*']});
});

/* good attitude jar: add glitter; the third tap fills it and earns the day's behavior bonus */
function addGlitter(d,btn){
 const sh=S(),n=jarN(sh,d),i=D.indexOf(d),who=sh.name.trim();
 if(n>=JAR){btn.classList.remove('wig');void btn.offsetWidth;btn.classList.add('wig');if(!calm())glitter(btn,false);return}
 if(!sh.jars)sh.jars={};sh.jars[d]=n+1;jarPop=d;save();render();jarPop=null;
 const el=$(state.view==='today'?`#tv [data-jar="${d}"]`:`#tb [data-jar="${d}"]`)||btn;
 const undo=()=>{sh.jars[d]=n;save();render()};
 if(n+1>=JAR){cheer();setTimeout(cheer,600);toast(`Behavior bonus for ${DN[i]}`,undo);bonusCard(sh,i);if(!calm()){glitter(el,true);setTimeout(()=>glitter($('.party.bonus .jar')||el,true),350)}}
 else{toast(`Glitter in ${DN[i]}’s jar — ${n+1} of ${JAR}`,undo);if(!calm())glitter(el,false)}
}
function bonusCard(sh,i){
 document.querySelectorAll('.party.bonus').forEach(x=>x.remove());
 const who=sh.name.trim(),el=document.createElement('div');el.className='party bonus';el.setAttribute('role','status');
 el.innerHTML=`<span class="jar full">${jarSvg(JAR)}</span><b>Behavior Bonus!</b><span>Great attitude on ${DN[i]}${who?', '+esc(who):''}.</span>`;
 document.body.append(el);setTimeout(()=>el.classList.add('out'),2800);setTimeout(()=>el.remove(),3400);
}
/* glitter burst from a jar: a little puff per tap, a big sparkly fountain when it fills */
function glitter(el,big){
 const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*.35;
 const cv=document.createElement('canvas');cv.className='fw';cv.setAttribute('aria-hidden','true');document.body.append(cv);
 const dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;
 const g=cv.getContext('2d');g.scale(dpr,dpr);
 const bgc=BGS[S().bg][1],cols=[bgc,bgc,bgc,bgc,'#fff',PAL[S().col][1]];
 const N=big?200:30,parts=[];
 for(let k=0;k<N;k++){const a=-Math.PI/2+(Math.random()-.5)*(big?3.2:1.6),s=(big?3.5:1.8)+Math.random()*(big?8:2.8);
  parts.push({x:cx+(Math.random()-.5)*14,y:cy,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,decay:(big?.006:.02)+Math.random()*.006,sz:(big?3:2)+Math.random()*3,c:cols[k%cols.length],ph:Math.random()*6,star:Math.random()<.45})}
 let last=performance.now();
 function frame(now){const k=Math.min(3,(now-last)/16.7);last=now;g.clearRect(0,0,W,H);let alive=false;
  for(const p of parts){p.vy+=.07*k;p.vx*=.985;p.vy*=.985;p.x+=p.vx*k;p.y+=p.vy*k;p.life-=p.decay*k;if(p.life<=0)continue;alive=true;
   g.globalAlpha=Math.max(0,p.life)*(.6+.4*Math.sin(now/90+p.ph));g.fillStyle=p.c;g.strokeStyle='rgba(29,26,22,.45)';g.lineWidth=1;
   if(p.star){const s=p.sz*1.6;g.beginPath();g.moveTo(p.x,p.y-s);g.lineTo(p.x+s*.3,p.y-s*.3);g.lineTo(p.x+s,p.y);g.lineTo(p.x+s*.3,p.y+s*.3);g.lineTo(p.x,p.y+s);g.lineTo(p.x-s*.3,p.y+s*.3);g.lineTo(p.x-s,p.y);g.lineTo(p.x-s*.3,p.y-s*.3);g.closePath();g.fill();g.stroke()}
   else{g.beginPath();g.arc(p.x,p.y,p.sz*.6,0,7);g.fill();g.stroke()}}
  g.globalAlpha=1;if(alive)requestAnimationFrame(frame);else cv.remove()}
 requestAnimationFrame(frame);
}

/* clear week, remove chart, undo */
let tt=0,undoFn=null;
/* clear week: stickers come off and the chart moves to its next week */
function clearWeek(idx){
 const before=idx.map(i=>{const sh=state.sheets[i];return[sh,sh.weekOf,sh.chores.map(c=>[c,clone(c.done)]),clone(sh.jars||{})]});
 idx.forEach(i=>{const sh=state.sheets[i];sh.weekOf=nextWeek(sh);sh.chores.forEach(c=>c.done={});sh.jars={}});
 save();$('#dc').close();render();
 const one=idx.length===1?state.sheets[idx[0]]:null;
 toast(one?`Cleared — now the week of ${weekLabel(one.weekOf)}`:'Everyone’s chart cleared for their next week',
  ()=>{before.forEach(([sh,wk,l,jr])=>{sh.weekOf=wk;sh.jars=jr;l.forEach(([c,dn])=>{c.done=dn})});save();render()});
}
$('#clr').onclick=()=>{
 $('#dcP').textContent=`Stickers come off and this chart moves to the week of ${weekLabel(nextWeek(S()))}. Chores and checklists stay. You can undo right after.`;
 $('#dc').showModal();
};$('#dcN').onclick=()=>$('#dc').close();
$('#dcY').onclick=()=>clearWeek([state.active]);$('#dcB').onclick=()=>clearWeek(state.sheets.map((_,i)=>i));
/* duplicate chart: an exact copy (chores, checklists, stickers, colors, week), placed right after it */
$('#dup').onclick=()=>{
 const src=S(),i=state.active,cp=clone(src);
 cp.id=uid();cp.chores.forEach(c=>c.id=uid());cp.name=src.name?(src.name+' Copy').slice(0,30):'';
 state.sheets.splice(i+1,0,cp);state.active=i+1;save();render();
 const nm=$('#nm');nm.focus();nm.select();
 toast(`Duplicated ${label(src,i)}’s chart — type a new name on the tab`,()=>{const k=state.sheets.indexOf(cp);if(k<0)return;state.sheets.splice(k,1);state.active=Math.min(i,state.sheets.length-1);save();render()});
};
$('#rm').onclick=()=>{$('#drT').textContent=`Remove ${label(S(),state.active)}’s Chart?`;$('#dr').showModal()};
$('#drN').onclick=()=>$('#dr').close();
$('#drY').onclick=()=>{
 if(state.sheets.length<2)return;const i=state.active,gone=state.sheets[i];
 state.sheets.splice(i,1);state.active=Math.max(0,i-1);save();$('#dr').close();render();
 toast(`Removed ${label(gone,i)}’s chart`,()=>{state.sheets.splice(i,0,gone);state.active=i;save();render()});
};
$('#toU').onclick=()=>{if(undoFn)undoFn();undoFn=null;$('#to').classList.remove('show')};
function toast(t,undo){$('#toT').textContent=t;undoFn=undo||null;$('#toU').hidden=!undo;$('#to').classList.add('show');clearTimeout(tt);tt=setTimeout(()=>{$('#to').classList.remove('show');undoFn=null},8000)}

/* back up + restore */
$('#bk').onclick=()=>{
 save(true);const json=JSON.stringify(state,null,1),blob=new Blob([json],{type:'application/json'});
 const f=`chorey-charty-backup-${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}.json`;
 const file=new File([blob],f,{type:'application/json'});
 if(navigator.canShare&&navigator.canShare({files:[file]}))navigator.share({files:[file],title:'Chorey Charty backup'}).catch(()=>{});
 else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
};
/* restore from a backup file */
function restoreFrom(text){
 if(text.length>5e6)throw new Error('too big');
 const s=normState(JSON.parse(text));if(!s)throw new Error('not a backup');
 const prev=clone(state);state=s;save(true);render();
 const n=s.sheets.length;toast(`Restored ${n} chart${n>1?'s':''}`,()=>{state=normState(prev);save(true);render()});
}
$('#rs').onclick=()=>$('#rf').click();
$('#rf').addEventListener('change',async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{restoreFrom(await f.text())}catch(err){toast('That file isn’t a Chorey Charty backup.')}
});

render();
// a new day while the app stayed open in the background: check each time it comes back on screen
function newDay(){if(setToday()){render();cheer()}}   // Dusty hops to show it's a new day
document.addEventListener('visibilitychange',()=>{if(!document.hidden)newDay()});
window.addEventListener('pageshow',newDay);window.addEventListener('focus',newDay);
/* swipe down from the top to refresh, like other apps: save, Dusty hops, then the app reloads
   (the same as closing and reopening it: today's date, the saved charts and any app update) */
const ptr=$('#ptr'),PULL=72;let pull=null;
addEventListener('touchstart',e=>{
 if(ptr.classList.contains('busy')||e.touches.length>1||scrollY>0||document.querySelector('dialog[open]')||e.target.closest('.grip,input,textarea'))return;
 pull={x:e.touches[0].clientX,y:e.touches[0].clientY,d:0,on:false};
},{passive:true});
addEventListener('touchmove',e=>{
 if(!pull)return;const t=e.touches[0],dx=t.clientX-pull.x,dy=t.clientY-pull.y;
 if(!pull.on){                                  // only a downward swipe that starts at the very top
  if(dy<-6||Math.abs(dx)>Math.max(10,dy)||scrollY>0){pull=null;return}
  if(dy<10)return;pull.on=true;ptr.classList.add('pulling');
 }
 e.preventDefault();
 pull.d=Math.min(PULL*1.5,(dy-10)*.55);
 ptr.style.transform=`translate(-50%,${pull.d}px) rotate(${Math.min(0,pull.d-PULL)*.2}deg)`;
 ptr.classList.toggle('ready',pull.d>=PULL);
},{passive:false});
function letGo(){
 if(!pull)return;const go=pull.on&&pull.d>=PULL;pull=null;ptr.classList.remove('pulling','ready');
 if(!go){ptr.style.transform='';return}
 ptr.style.transform=`translate(-50%,${PULL}px)`;ptr.classList.add('busy');save(true);
 setTimeout(()=>location.reload(),900);          // long enough to see Dusty hop
}
addEventListener('touchend',letGo);addEventListener('touchcancel',()=>{if(pull)pull.d=0;letGo()});
if(!canSave)toast('This browser isn’t letting the chart save. Changes will be lost when you close it.');
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
