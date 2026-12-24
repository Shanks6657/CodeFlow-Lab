'use strict';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const el=id=>document.getElementById(id);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=i=>String(i).padStart(2,'0');
const uiIcons={
 code:'m7 7-5 5 5 5m10-10 5 5-5 5m-3-13-4 16',
 back:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',
 left:'M20 12H4m6 6-6-6 6-6',right:'M4 12h16m-6-6 6 6-6 6',
 pause:'M9 5v14m6-14v14',play:'m7 4 12 8-12 8z',
 again:'M4 4v6h6M4 10a8 8 0 1 1 1 7',
 check:'m4 12 5 5L20 6',copy:'M8 8h12v13H8zM4 16V3h12',
 info:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 11v5M12 7v.5',
 pointer:'m4 3 16 8-7 2-2 7zM14 14l6 6',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 menu:'M3 6h18M3 12h18M3 18h18',close:'m6 6 12 12M6 18 18 6',
 line:'M4 6h8M4 12h16M4 18h11',data:'M4 7h16m-4-4 4 4-4 4M20 17H4m4 4-4-4 4-4',
 mark:'M6 3h12v18l-6-4-6 4z',pin:'M9 4h6l1 7 3 3H5l3-3zM12 14v7',
 joystick:'M5 3h14v18H5zM9 8h6M9 12h6m-6 4h3'
};
const icon=(s,n=17)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="${s==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${s==='pause'?3:1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${uiIcons[s]}"/></svg>`;

// 每个图标都是独立描绘的组件，不依赖外部图标库。
const art={
 screen:'<rect x="4" y="6" width="40" height="30" rx="5"/><path d="M5 15h38M14 23l4 3-4 3m9 0h7M24 36v6m-9 0h18"/><path class="color" d="M9 11h1m4 0h1m4 0h1"/>',
 route:'<path d="M4 18 24 8l20 10-20 10z"/><path d="m4 25 20 10 20-10M4 32l20 10 20-10"/><path class="color" d="m17 17 6 3 8-4"/>',
 layers:'<path d="M4 16 24 6l20 10-20 10z"/><path d="m4 23 20 10 20-10M4 30l20 10 20-10"/><path class="color" d="m10 19 20-10"/>',
 db:'<path d="M8 13v23c0 9 32 9 32 0V13"/><ellipse cx="24" cy="12" rx="16" ry="6"/><path d="M8 23c0 9 32 9 32 0"/><path class="color" d="M14 22h1m-1 12h1"/>',
 server:'<rect x="5" y="6" width="38" height="15" rx="4"/><rect x="5" y="27" width="38" height="15" rx="4"/><path d="M12 13h8m-8 21h8"/><path class="color" d="M35 13h.3M35 34h.3"/>',
 code:'<rect x="4" y="7" width="40" height="34" rx="5"/><path d="m16 19-6 6 6 6m16-12 6 6-6 6"/><path class="color" d="m26 17-5 16"/>',
 file:'<path d="M10 5h20l8 8v30H10zM29 5v10h9M16 22h16m-16 6h16m-16 6h8"/><path class="color" d="M17 14h4"/>',
 lock:'<rect x="8" y="19" width="32" height="24" rx="5"/><path d="M15 19v-6a9 9 0 1 1 18 0v6"/><path class="color" d="M24 29v5"/>',
 users:'<circle cx="18" cy="15" r="8"/><path d="M4 39a14 13 0 0 1 28 0zm27-31a8 8 0 0 1 0 15m2 4q10 3 10 12h-6"/>',
 user:'<circle cx="24" cy="15" r="9"/><path d="M7 42a17 14 0 0 1 34 0z"/><path class="color" d="m20 16 1 1m5-1 1 1"/>',
 cpu:'<rect x="8" y="8" width="32" height="32" rx="4"/><path d="M15 3v5m9-5v5m9-5v5M15 40v5m9-5v5m9-5v5M3 15h5m-5 9h5m-5 9h5m32-18h5m-5 9h5m-5 9h5"/><rect class="color" x="17" y="17" width="14" height="14" rx="2"/>',
 box:'<path d="m24 4 19 10-19 10L5 14zM5 14v20l19 10 19-10V14M24 24v20"/><path class="color" d="m15 9 18 10v8"/>',
 bell:'<path d="M7 35h34l-4-8v-8a13 13 0 0 0-26 0v8zM20 41q4 4 8 0"/><path class="color" d="m6 11-2 5m38-5 2 5"/>',
 shield:'<path d="M24 4 6 12v9q0 14 18 23 18-9 18-23v-9z"/><path class="color" d="m16 23 5 5 11-11"/>',
 clock:'<circle cx="24" cy="24" r="19"/><path class="color" d="M24 13v12l8 5"/>',
 search:'<circle cx="21" cy="21" r="15"/><path class="color" d="M32 32 43 43"/>',
 check:'<circle cx="24" cy="24" r="19"/><path class="color" d="m14 23 7 7 13-13"/>'
};
function picture(type){
 return `<svg class="sceneIcon" viewBox="0 0 48 48" stroke="currentColor" stroke-width="2.45" fill="var(--wash)" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[type]||art.code}</svg>`;
}
const lessonIds=catalog.flatMap(g=>g.ids);
const lessons=lessonIds.map(id=>window.COURSE.find(l=>l.id===id));
function describe(s) {
 return esc(s).replace(/(@?[A-Za-z][\w.]*\(\)|@[A-Za-z]\w+|\b(?:String|int|return|try|void|false|true|null|conn|spot|total|show|count)\b)/g,'<b>$1</b>');
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let lesson,position,selected,stepIndex,auto=false,timer,interval=4400,frames=[];
let activeHop,hopDuration,segment=0,displayLine=1,mode='idle',speed=1;
const groupName=i=>catalog.find(g=>g.ids.includes(lessonIds[i])).title;
const saved=new Set();
try{JSON.parse(localStorage.getItem('reader-stars')||'[]').forEach(id=>saved.add(id))}catch{}
function guide(){
 stop();stopClock();pauseMap();
 el('guide').innerHTML=`<form method="dialog"><button aria-label="关闭">${icon('close',21)}</button></form>
 <h2>从总览进入代码</h2>
 <p>首页顶部按模块切换课程。点侧栏的模块名可以展开或收起列表，按 / 搜索全部课程。桌面端可收起侧栏，点图标重新展开。收藏的课程集中在“我的收藏”。</p>
 <p>在总览切换查询、发布、抢单和午餐下单，点播放或按左右键单步移动。点组件可定位到它的下一次出现，浅色组件只显示职责。点课程页顶部的总览可回到刚才的步骤。</p>
 <p>指向一行看语法和用途，停在单词上看它来自哪里。手机点单词或行号。用 [ 和 ] 逐词查看，Esc 关闭释义。变量旁的横线表示还没得到值，或已经离开作用域。null 是具体的空引用。</p>
 <h3>逐行和单步有什么区别？</h3><p>代码框的 ↑ ↓ 按源码顺序选行，显示这一行完成后的状态。图上的 ← → 每次只走一段数据传递。悬停一行会演示这一行，单击可以重放。点播放沿业务流程前进，暂停后可以继续或回退。按倍速按钮调节节奏。</p>
 <h3>怎样看方法调用？</h3><p>在查票价的第 7 行，quote 暂停在调用处。高亮会跳到第 10、11 行再回来。点下方的调用步骤可以停在对应时刻。变量和表格内的绿色代表这一步发生的变化。</p>
 <p>课程图用预先写好的数据展示一种执行顺序。前端联调模块首页有一个例外，通过本机实验室打开时，切换身份会向实验室的 Java 服务发送只读 GET 请求。离线文件使用相同的固定样例。</p>
 <p>收藏仅保存在当前浏览器。使用离线版也能看到全部内容。</p>`;
 el('guide').showModal();
}
function bookmark(){
 const on=saved.has(lesson.id);
 el('star').innerHTML=icon('mark',16)+(on?'已收藏':'收藏');
 el('star').title=on?'取消收藏':'收藏本课';
 el('star').setAttribute('aria-pressed',String(on));
}
function loadLesson(){
 renderPage(location.hash.slice(1));
}
function renderPage(id){
 stop();stopClock();clearWord();pauseMap();toggleMenu(false,false);
 const view=id.startsWith('module/')?id.slice(7):'';
 if(id==='favorites'||catalog.some(g=>g.id===view)){modulePage(view||'favorites');return}
 position=lessonIds.indexOf(id);
 if(position<0){overview(id);return}
 lesson=lessons[position];selected=-1;
 const l=lesson;
 document.title=l.name+' · Java 全栈图解';
 el('bar').innerHTML=`<button id="menu" aria-label="展开目录">${icon('menu',20)}</button><span class="crumb"><a href="${returnToMap}">总览</a>${icon('next',13)}<span class="modName"><a href="#module/${activeGroup()}">${groupName(position)}</a> ${icon('next',13)}</span> <b>${l.name}</b></span>
 <span class="count">${pad(position+1)} / ${lessons.length}</span>
 <button id="star"></button><button class="info" aria-label="阅读说明">${icon('info',18)}</button>`;
 $('#menu').onclick=()=>toggleMenu(true); $('.info').onclick=guide;
 $('#star').onclick=()=>{
  if(saved.has(l.id))saved.delete(l.id);else saved.add(l.id);
  try{localStorage.setItem('reader-stars',JSON.stringify([...saved]))}catch{}
  updateSideBookmark(l.id);bookmark();
 };
 sidebar(); bookmark();
 el('reader').innerHTML=`<div class="intro"><h1>${esc(l.title)}</h1><p>${esc(l.summary)}</p></div>
 <section class="studio">
 <div class="flowhead"><h2>${icon('data',19)} 数据流 <span class="simulation">${frontSources[l.id]?'源码简例':'示意'}</span></h2>
   <div class="transport">
   <button id="reset" title="回到开始" aria-label="回到开始">${icon('again')}</button>
   <button id="prev" title="上一步数据传递 ←" aria-label="上一步数据传递">${icon('back')}</button><span id="page"></span>
   <button id="next" title="下一步数据传递 →" aria-label="下一步数据传递"><span>单步</span>${icon('next')}</button>
   <div class="paceWrap"><button id="speed" aria-label="调整播放速度" aria-expanded="false" aria-controls="rates">1×</button>
    <div id="rates" hidden><div>播放速度 <output id="rateNow"></output></div>
    <input id="pace" type="range" min="0.4" max="2.5" value="1" step="0.1" aria-label="播放倍速">
    <div>${[0.5,1,1.5,2].map(v=>`<button data-speed="${v}">${v}×</button>`).join('')}</div></div></div><button id="play"></button>
   </div>
  </div>
  <div id="stage">
    <svg id="wires" aria-hidden="true"></svg>
    <div id="label"></div>
    <div class="actors">${l.nodes.map(([n,k],i)=>`<div class="actor a${i}"><div class="portrait">${picture(k)}</div><div class="actorText"><h3>${esc(n)}</h3><span></span></div></div>`).join('')}</div>
  </div>
  <div class="rail" aria-label="流程定位">${l.path.map((line,i)=>`<button aria-label="步骤 ${i+1}" data-step="${i}" title="第 ${line} 行 · ${esc(l.lines[line-1][1])}"></button>`).join('')}</div>
 </section>
 <div class="workspace">
  <section class="editor">
   <div class="file"><div><i></i>${esc(l.file)}</div><span>${l.lines.length} 行</span><button id="linePrev" title="上一行 ↑" aria-label="上一行源码">↑</button><button id="lineNext" title="下一行 ↓" aria-label="下一行源码">↓</button><button id="copy" title="复制完整片段" aria-label="复制完整片段">${icon('copy',16)}</button></div>
   <div id="listing" role="group" aria-label="可交互代码">${l.lines.map(([s,t],i)=>`<button class="row" data-line="${i+1}" aria-label="第 ${i+1} 行 ${esc(s)}，${esc(t)}"><em>${i+1}</em><code></code></button>`).join('')}</div>
   <div id="hint"></div>
  </section>
  <section class="explain" aria-live="polite">
   <div class="exptop"><b id="lineno"></b><h2 id="headline"></h2></div>
   <div class="piece"><h4>${icon('code',16)} 语法怎么读</h4><p id="grammar"></p></div>
   <div class="piece"><h4>${icon('data',16)} 在这个例子里</h4><p id="meaning"></p></div>
   <div id="callflow" hidden></div>
   <div id="receipt"></div>
  </section>
  <aside class="snapshots" aria-label="当前时刻的数据"><section id="vars"></section><section id="internal"></section></aside>
 </div>
 <div class="under"><h2>理解这个机制</h2><div class="cards">${l.concept.map(([k,v],i)=>`<div><h3><i>${pad(i+1)}</i>${esc(k)}</h3><p>${describe(v)}</p></div>`).join('')}</div>
 <p class="takeaway">${icon('check',18)}<span>${esc(l.result)}</span></p></div>
 <section class="interview"><h3><small>面试常问</small>${esc(l.qa[0])}</h3><p>${esc(l.qa[1])}</p>
 ${followups[l.id]?`<details><summary>追问　${esc(followups[l.id][0])}</summary><p>${esc(followups[l.id][1])}</p></details>`:''}</section>
 ${frontReferences(l.id)}
 <footer><a href="#${position?lessonIds[position-1]:'overview'}">${icon('left')} ${position?lessons[position-1].name:'技术栈关系总览'}</a>
 <a href="#${lessonIds[position+1]||'overview'}">${position===lessons.length-1?'返回总览':lessons[position+1].name} ${icon('right')}</a></footer>`;
 el('play').onclick=play;
 el('reset').onclick=()=>seek(lesson.path[0],0);
 el('speed').onclick=()=>{el('rates').hidden=!el('rates').hidden;el('speed').setAttribute('aria-expanded',String(!el('rates').hidden))};
 el('pace').value=String(speed);
 el('pace').oninput=e=>setSpeed(+e.target.value);
 $$('#rates button').forEach(b=>b.onclick=()=>{setSpeed(+b.dataset.speed);el('rates').hidden=true;el('speed').setAttribute('aria-expanded','false')});
 el('prev').onclick=()=>move(-1);el('next').onclick=()=>move(1);
 el('linePrev').onclick=()=>sourceMove(-1);el('lineNext').onclick=()=>sourceMove(1);
 el('copy').onclick=copy;
 $$('.rail button').forEach((btn,i)=>btn.onclick=()=>go(i));
 decorateWords();
 $$('.row').forEach((row,i)=>{
   row.onpointerenter=e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')inspect(i+1,true)};
   row.onfocus=()=>{if(row.matches(':focus-visible'))inspect(i+1)};
   row.onclick=e=>{
     const touching=e.pointerType==='touch'||matchMedia('(hover:none)').matches;
     const word=e.target.closest('.word');
     inspect(i+1,true);
     if(word)wordHint(word);
     if(touching&&!word&&innerWidth<850)bringNote();
   };
 });
 window.scrollTo(0,0);
 hint();rate();go(0);
}
function bringNote(){
 const note=$('.explain').getBoundingClientRect();
 const row=$('.row.chosen').getBoundingClientRect();
 if(note.bottom>innerHeight||note.top<0)window.scrollBy({top:Math.min(row.top-12,note.bottom-innerHeight+12),behavior:motion.matches?'instant':'smooth'});
}
async function copy(){
 const text=lesson.lines.map(l=>l[0]).join('\n');
 const btn=el('copy');
 try{await navigator.clipboard.writeText(text);btn.textContent='已复制'}catch{
  const area=document.createElement('textarea');area.value=text;document.body.append(area);area.select();
  btn.textContent=document.execCommand('copy')?'已复制':'未复制';area.remove();
 }
 setTimeout(()=>btn.innerHTML=icon('copy',16),1400);
}
function rate(){
 el('speed').textContent=speed+'×';
 el('pace').value=String(speed);
 el('rateNow').textContent=speed+'×';
 $$('#rates button').forEach(b=>b.classList.toggle('chosen',Number(b.dataset.speed)===speed));
}
function setSpeed(next){
 speed=next;rate();
 if(mode!=='idle')schedule();
}
function stop(){
 clearTimeout(timer);
 mode='idle';auto=false;
 if(lesson&&el('play'))controls();
}
function play(){
 if(mode!=='idle'){
   stop();frames.forEach(f=>f.finish());return;
 }
 const n=stepIndex<0||atEnd()?lesson.path[0]:selected;
 present(n,n===selected&&!atEnd()?segment:0,'play');
}
function atEnd(){
 return stepIndex===lesson.path.length-1&&segment===hopsFor(selected).length-1;
}
function delay(){
 const count=hopsFor(selected).length;
 const min=interval<500?0:1500;
 return Math.max(min,interval/count)/speed;
}
function schedule(){
 clearTimeout(timer);
 if(mode==='idle')return;
 timer=setTimeout(()=>{
   if(segment+1<hopsFor(selected).length)present(selected,segment+1,mode);
   else if(mode==='play'&&stepIndex+1<lesson.path.length)present(lesson.path[stepIndex+1],0,'play');
   else stop();
 },delay());
}
function move(dir){
 const at=segment+dir;
 const hops=hopsFor(selected);
 if(at>=0&&at<hops.length){seek(selected,at);return}
 let next=stepIndex+dir;
 if(stepIndex<0){
    const near=lesson.path.map((n,i)=>[n,i]).filter(([n])=>(n-selected)*dir>0).sort(([a],[b])=>(a-b)*dir);
    next=near[0]?.[1]??(dir>0?0:lesson.path.length-1);
 }
 const line=lesson.path[next];
 if(line)seek(line,dir>0?0:hopsFor(line).length-1);
}
function sourceMove(dir){
 const line=Math.min(lesson.lines.length,Math.max(1,displayLine+dir));
 seek(line,hopsFor(line).length-1);
 $('.row.chosen').scrollIntoView({block:'nearest'});
}
function seek(n,i){present(n,i,'idle')}
function go(index){inspect(lesson.path[index],true)}
function inspect(n,force=false){
 if(!force&&n===selected)return;
 const preview=!motion.matches&&hopsFor(n).length>1;
 present(n,preview?0:hopsFor(n).length-1,preview?'preview':'idle');
}
function controls(){
 const count=hopsFor(selected).length;
 const max=lesson.path.reduce((sum,n)=>sum+hopsFor(n).length,0);
 const current=lesson.path.slice(0,stepIndex).reduce((sum,n)=>sum+hopsFor(n).length,0)+segment+1;
 el('page').textContent=stepIndex<0?'L'+displayLine:pad(current)+' / '+pad(max);
 el('prev').disabled=stepIndex===0&&segment===0;el('next').disabled=atEnd();
 el('linePrev').disabled=displayLine===1;el('lineNext').disabled=displayLine===lesson.lines.length;
 el('play').innerHTML=mode!=='idle'?icon('pause',15)+'暂停':atEnd()?icon('again',15)+'重播':icon('play',15)+'播放';
 el('play').title=mode==='preview'?'暂停本行演示':mode==='play'?'暂停播放':'沿业务流程播放';
 $$('.rail button').forEach((b,i)=>{
   b.className=i===stepIndex?'here':i<stepIndex?'past':'';
   b.style.setProperty('--part',((segment+1)/count*100)+'%');
 });
}
function hint(){
 el('hint').innerHTML=icon('pointer',15)+'<span class="mouse">悬停读代码和单词 · 单击重放一行 · ↑ ↓ 逐行</span><span class="touch">点单词看含义，点行号读整行</span>';
}
function present(n,i,run){
 clearTimeout(timer);
 if(n!==selected)clearWord();
 selected=n;segment=i;stepIndex=lesson.path.indexOf(n);
 const hops=hopsFor(n);
 mode=run==='preview'&&i===hops.length-1?'idle':run;
 auto=mode==='play';
 hopDuration=Math.min(1450/speed,delay());
 renderHop(hops[i],i,hops.length);
 controls();schedule();
}
function lineExplanation(line){
 displayLine=line;
 const [,title,grammar,meaning]=lesson.lines[line-1];
 $$('.row').forEach((row,i)=>{
   row.classList.toggle('chosen',line===i+1);row.setAttribute('aria-pressed',String(line===i+1));
 });
 el('lineno').textContent='第 '+line+' 行';
 el('headline').textContent=title;
 el('grammar').innerHTML=describe(grammar);
 el('meaning').innerHTML=describe(meaning);
}
function renderHop(hop,i,count){
 activeHop=hop;
 const call=calls[lesson.id]?.[selected];
 lineExplanation(call?.lines[i]||selected);
 const [a,b,payload,states=lesson.lines[selected-1][7]]=hop;
 const counter=count>1?' <small>'+ (i+1)+' / '+count+'</small>':'';
 el('receipt').innerHTML=counter+`<span>${esc(lesson.nodes[a][0])}</span>${a===b?icon('again',15):icon('right',17)+'<span>'+esc(lesson.nodes[b][0])+'</span>'}<strong>${esc(payload)}</strong>`;
 $$('.actor').forEach((actor,i)=>{
  actor.classList.toggle('from',i===a&&i!==b);
  actor.classList.toggle('to',i===b);
  const state=actor.querySelector('span');
  const changed=state.textContent!==states[i];
  state.textContent=states[i];
  if(changed&&!motion.matches)state.animate([{opacity:.25,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:375});
 });
 drawState(selected,i);
 drawPath(true);
}
function drawPath(animate=false){
 if(!lesson||!el('stage'))return;
 const [a,b,payload]=activeHop;
 const svg=el('wires'),stage=el('stage'),label=el('label'),rect=stage.getBoundingClientRect();
 const actors=$$('.actor');
 const points=actors.map(m=>{
   const r=m.getBoundingClientRect();
   return {x:r.left-rect.left+r.width/2,y:r.top-rect.top-5};
 });
 const {x:x0,y}=points[a],x1=points[b].x;
 const dir=Math.sign(x1-x0)||1;
 const middle=(x0+x1)/2;
 const lift=23;
 const self=a===b;
 const radius=Math.min(y-lift-11,self?Math.min(29,rect.width/14):Math.min(Math.abs(x0-x1)/3,23));
 const start=self?x0-radius:x0,end=self?x1+radius:x1;
 const d=`M ${start} ${y} V ${lift+radius} Q ${start} ${lift} ${start+dir*radius} ${lift} H ${end-dir*radius} Q ${end} ${lift} ${end} ${lift+radius} V ${y-4}`;
 svg.innerHTML=`<defs><marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path fill="#e67c2d" d="M0 0 10 5 0 10z"/></marker></defs>
  <path d="${d}" fill="none" stroke="#e67c2d" stroke-width="2" marker-end="url(#tip)" id="linePath"/>
  <circle cx="${start}" cy="${y}" r="3.2" fill="#e67c2d"/>
  <circle id="cargo" r="6" fill="#ff9f43" stroke="#fff" stroke-width="2" opacity="0"/>`;
 label.textContent=payload;
 const stayInside=x=>Math.min(rect.width-label.offsetWidth/2-6,Math.max(label.offsetWidth/2+6,x));
 const origin=stayInside(x0),target=stayInside(self?middle:x1);
 label.style.left=target+'px';
 frames.forEach(f=>f.cancel());frames=[];
 if(animate&&!motion.matches){
   const dot=el('cargo');
   const path=el('linePath'),len=path.getTotalLength();
   const coords=Array.from({length:61},(_,i)=>{
     const pt=path.getPointAtLength(len*i/60);
     return {transform:`translate(${pt.x}px,${pt.y}px)`,opacity:i<58?1:0};
   });
   const duration=Math.round(hopDuration*.77);
   frames.push(dot.animate(coords,{duration,easing:'ease-in-out'}));
   const from='translate(calc(-50% + '+(origin-target)+'px),0) scale(.96)';
   frames.push(label.animate([{transform:from},{transform:'translate(-50%,0) scale(1)'}],{duration,easing:'ease-in-out'}));
   frames.push(actors[b].animate([{boxShadow:'0 0 0 0 #e67c2d42'},{boxShadow:'0 0 0 7px #e67c2d00'}],{duration:duration*.43,delay:duration*.8}));
 }
}
$('#shade').onclick=()=>toggleMenu(false);
function closeRates(){
 if(!el('rates'))return;
 el('rates').hidden=true;el('speed').setAttribute('aria-expanded','false');
}
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('.paceWrap'))closeRates();
});
document.addEventListener('keydown',e=>{
 if(el('guide').open||e.isComposing)return;
 if(e.key==='Escape'){clearWord();closeRates();toggleMenu(false);return}
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input'))return;
 if(e.key==='/'){e.preventDefault();focusFilter();return}
 if(document.body.classList.contains('menu')||e.target.closest('#sidebar,.moduleTabs,.courseGrid'))return;
 if(!lesson){
   if(!el('architecture'))return;
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();mapTo(mapIndex+(e.key==='ArrowRight'?1:-1))}
   if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();toggleMap()}
   return;
 }
 if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();play()}
 if(['ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault();sourceMove(e.key==='ArrowUp'?-1:1);
 }
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
 if(e.code==='BracketLeft'||e.code==='BracketRight'){e.preventDefault();readWord(e.code==='BracketLeft'?-1:1)}
});
window.addEventListener('hashchange',loadLesson);
window.addEventListener('resize',()=>{clearWord();drawPath();if(lesson)callDiagram(selected,displayLine,segment)});
loadLesson();
