const $=s=>document.querySelector(s);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const symbols={
meal:'M3 17a9 9 0 0 1 18 0H3ZM2 20h20M12 8V5M10 5h4M6 4v2M18 3v2',
screen:'M3 4h18v13H3z M8 21h8M12 17v4M7 9l2 2-2 2M12 13h4',
route:'M9 4H5v16h4M15 4h4v16h-4M2 12h12m-3-3 3 3-3 3',
layers:'m12 3 10 5-10 5L2 8z M2 12l10 5 10-5M2 16l10 5 10-5',
db:'M3 6a9 3 0 0 0 18 0 9 3 0 0 0-18 0v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
file:'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h4',
shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6z M8 12l3 3 5-6',
user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
users:'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 20a7 6 0 0 1 14 0M16 4a4 4 0 0 1 0 8M18 14q4 1 4 6',
server:'M3 4h18v6H3zM3 14h18v6H3zM7 7h1M7 17h1',
box:'m12 2 10 5-10 5L2 7zM2 7v10l10 5 10-5V7M12 12v10M7 4.5l10 5',
minus:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M7 12h10',
clock:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 6v6l4 2',
lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
cpu:'M5 5h14v14H5zM9 9h6v6H9zM8 2v3M16 2v3M8 19v3M16 19v3M2 8h3M2 16h3M19 8h3M19 16h3',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0',
check:'m4 12 5 5L20 6',play:'m7 4 12 8-12 8z',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',copy:'M8 8h12v13H8zM4 16V3h12',
menu:'M3 6h18M3 12h18M3 18h18',code:'m7 7-5 5 5 5m10-10 5 5-5 5m-3-13-4 16',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
info:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 11v5M12 7v.5',
reset:'M4 4v6h6M4 10a8 8 0 1 1 1 7',expand:'M8 4H4v4M16 4h4v4M4 16v4h4M16 20h4v-4',
};
const icon=(k,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${symbols[k]}"/></svg>`;
const num=i=>String(i+1).padStart(2,'0');
let pos,lesson,choice,phase,tab,source,users=4,answer,playing,runId=0,mode='检测服务',online=false;
let timer,completed=[],paused=false;
const records=new Map();
try {completed=JSON.parse(localStorage.getItem('meal.lessons')||'[]');}catch{}
const current=()=>lesson.cases[choice];
const fill=s=>s.replaceAll('{n}',users);
const scenarios=LESSONS.reduce((n,l)=>n+l.cases.length,0);
function sidebar(){
  let group='';
  $('#side').innerHTML=`<div class="brand"><i>${icon('meal',27)}</i><div>午间实验室<small>JAVA BACKEND LAB</small></div></div>
  <div class="side-title">实验目录 <b>${LESSONS.length}</b></div>
  <nav>${LESSONS.map((l,i)=>{
    let h=group!==l.group?`<h4>${l.group}</h4>`:''; group=l.group;
    return h+`<a href="#${l.id}" class="${i===pos?'active':''}" aria-current="${i===pos?'page':'false'}"><em>${num(i)}</em>${l.name}${completed.includes(l.id)?icon('check',15):''}</a>`;
  }).join('')}</nav><button class="guide" onclick="guide()">${icon('book')} 使用说明与运行方式</button>`;
  $('#side nav').onclick=()=>menu(false);
}
function bar(){
  $('#bar').innerHTML=`<button class="plain hamburger" aria-label="打开目录" onclick="menu(true)">${icon('menu')}</button><div class="crumb">后端实验室 <span>/</span> ${lesson.group}</div>
  <button class="mode ${online?'live':''}" onclick="guide()"><i></i>${mode}</button>
  <button class="plain" aria-label="使用说明" onclick="guide()">${icon('info',19)}</button>`;
}
function menu(on){document.body.classList.toggle('menu',on);$('#shade').hidden=!on}
$('#shade').onclick=()=>menu(false);
function guide(){
  $('#help').innerHTML=`<form method="dialog"><button class="close">关闭</button></form><h2>怎么使用实验室</h2>
    <p>一份番茄炒蛋饭串起 ${LESSONS.length} 个主题、${scenarios} 个场景。先选一个条件，点「运行实验」，再改一个条件比较。步骤卡可以直接点选。源码的行号对应本地 Java 文件，绿色高亮标出本步建议阅读的位置。</p>
    <h3>当前 · ${mode}</h3>
    <p>双击 web/index.html 可离线阅读并播放四步推演。运行项目根目录的 启动实验室.cmd 后访问 <a href="http://127.0.0.1:18731/">127.0.0.1:18731</a>，页面将调用本机 Java 服务。端口占用时请先检查原窗口。</p>
    <p>动画为教学解释，顺序按场景编写。只有「响应」内标为实测的数据来自接口。实验使用 H2 内存库，重启清空。并发、事务、发件箱每次重置实验表，和提交接口写入的表分开。</p>
    <p>缓存默认用 Java Map，启动可选 Redis 后以响应中 engine 为准。租约和 ACK 是过程模拟。线程与 SQL 在在线模式下真实运行。实验不连接你的项目数据库。</p>
    <p>参考题号对应 daily 根目录《Java后端实习八股_首轮精简版.txt》。目录的勾只代表你手动收藏了本节，记录保留在浏览器。</p>`;
  $('#help').showModal();
}
function openLesson(){
  pos=Math.max(0,LESSONS.findIndex(l=>l.id===location.hash.slice(1)));
  lesson=LESSONS[pos]; document.title=lesson.name+' · 午间实验室';
  choice=0;source=0;tab=0;sidebar();bar();render();window.scrollTo(0,0);
}
function render(){
  cancel();answer=null;phase=0;
  const l=lesson;
  $('#lesson').innerHTML=`<div class="kicker">实验 ${num(pos)} <span> / 12</span> <i></i> ${l.engine}</div>
    <h1>${l.title}</h1><p class="lead">${l.lead}</p>
    <div class="panels"><section class="lab">
      <div class="top"><h3>${icon('route')} 过程演示</h3><button class="plain reset" onclick="render()">${icon('reset',15)} 复位</button></div>
      <div class="options">${l.cases.map((c,i)=>`<button aria-pressed="${choice===i}" onclick="choose(${i})">${c[1]}</button>`).join('')}</div>
      ${['hot','race'].includes(l.id)?`<label>并发人数 <input type="range" min="2" max="12" value="${users}" oninput="count(this.value)"><b id="amount">${users}</b></label>`:''}
      <div class="grid"><div class="flow"></div><div id="text" aria-live="polite"></div></div>
      <div id="metrics"></div><div class="controls">
      <button id="run" class="primary" onclick="start()">运行实验</button>
      <div class="steps"><button id="prev" aria-label="上一步" onclick="step(phase-1)">${icon('left',16)}</button><span id="stepnum"></span><button id="next" aria-label="下一步" onclick="step(phase+1)">${icon('right',16)}</button></div></div>
    </section>
    <section id="editor"><div class="tabs"><button onclick="view(0)">${icon('code',16)} 源码</button><button onclick="view(1)">请求</button><button onclick="view(2)" id="resultTab">响应</button><span></span><button class="tool" title="复制内容" aria-label="复制内容" onclick="copyText(this)">${icon('copy',16)}</button><button class="tool" title="放大或缩小" aria-label="放大或缩小" onclick="zoom()">${icon('expand',16)}</button></div>
    <div id="files"></div><pre id="code"></pre><div id="caption"></div></section></div>
    <section id="compare" hidden></section>
    <section class="notes"><div class="headrow"><h2>把原理串起来</h2><button onclick="mark()" id="mark"></button></div>
    <div class="notesgrid">${l.notes.map(([t,b],i)=>`<div><h3><em>${num(i)}</em>${esc(t)}</h3><p>${esc(b)}</p></div>`).join('')}</div></section>
    <section class="qa"><div class="kicker">面试复述 <i></i> 八股题号 ${l.refs}</div><h2>${esc(l.qa[0])}</h2><p>${esc(l.qa[1])}</p><div class="tip">${icon('search',17)} <span>对照实验　${esc(l.qa[2])}</span></div></section>
    <footer>${pos?`<a href="#${LESSONS[pos-1].id}">←　${LESSONS[pos-1].name}</a>`:'<span></span>'}<a href="#${LESSONS[(pos+1)%LESSONS.length].id}">${pos===LESSONS.length-1?'回到起点':'下一节　'+LESSONS[pos+1].name}　→</a></footer>`;
  markText();draw();
}
function markText(){$('#mark').textContent=completed.includes(lesson.id)?'✓ 已收藏':'＋ 收藏本节'}
function mark(){
  completed=completed.includes(lesson.id)?completed.filter(id=>id!==lesson.id):[...completed,lesson.id];
  try{localStorage.setItem('meal.lessons',JSON.stringify(completed))}catch{}
  sidebar();markText();
}
function choose(i){choice=i;source=0;tab=0;render()}
function count(v){cancel();users=Number(v);$('#amount').textContent=v;answer=null;phase=0;draw()}
function cancel(){clearTimeout(timer);playing=false;paused=false;runId++}
function step(i){clearTimeout(timer);paused=Boolean((playing||paused)&&i<3);playing=false;phase=i;draw()}
function compare(){
  const key=lesson.id+(['race','hot'].includes(lesson.id)?users:'');
  if(answer&&!answer.error){
    if(!records.has(key))records.set(key,new Map());
    records.get(key).set(choice,observed());
  }
  const data=records.get(key),el=$('#compare');
  el.hidden=!data;
  if(!data)return;
  el.innerHTML='<h3>'+icon('layers')+' 对照记录 · '+(['race','hot'].includes(lesson.id)?users+' 人并发':'本页实测')+'</h3>'+
    lesson.cases.map((c,i)=>'<div class="record"><strong>'+c[1]+'</strong>'+
      (data.has(i)?data.get(i).map(x=>'<span>'+esc(x)+'</span>').join(''):'<button onclick="choose('+i+');start()">运行此场景 →</button>')+'</div>').join('');
}
function draw(){
  const c=current();
  $('.flow').innerHTML=lesson.flow.split('|').map((t,i)=>`<button onclick="step(${i})" class="node ${i===phase?'now':i<phase?'passed':''}" aria-current="${i===phase?'step':'false'}"><i>${icon(lesson.icons.split(' ')[i],25)}</i><b>${t}</b></button>`).join('');
  $('#text').innerHTML=`<small>步骤 ${num(phase)}　/　04</small><p>${esc(fill(c[2].split('|')[phase]))}</p>`;
  $('#stepnum').textContent=`${phase+1} / 4`;
  $('#prev').disabled=!phase;$('#next').disabled=phase===3;
  $('#run').innerHTML=playing?'暂停演示':icon('play',16)+(paused?'继续演示':online?'运行实验':'播放推演');
  compare();
  const real=answer&&!answer.error;
  $('#metrics').innerHTML=`<b>${answer?.error?'请求异常':real?'本次实测':'预期结果'}</b><div>${(answer?.error?['见响应面板']:real?observed():fill(c[3]).split('|')).map(x=>`<span>${esc(x)}</span>`).join('')}</div>`;
  $('#resultTab').textContent=answer?'响应 •':'响应';
  if(lesson.code.length>1) {
    if(['get','post'].includes(lesson.id))source=phase>=2&&c[0]!=='bad'?1:0;
    if(lesson.id==='race')source=c[0]==='lock'?1:0;
  }
  view(tab);
}
function observed(){
 const {status:s,body:b}=answer;
 if(s>=400||lesson.id==='auth')return ['HTTP '+s,b.code||b.error||'请求被拦截'];
 switch(lesson.id){
 case 'get':return ['HTTP '+s,'单价 '+b.dish.cents+' 分','合计 '+(b.totalCents/100).toFixed(2)+' 元'];
 case 'post':return ['HTTP '+s,'数量 '+b.qty,'新增 '+b.inserted+' 行'];
 case 'index':return ['H2','EXPLAIN','匹配 '+b.matched+' 行'];
 case 'tx':case 'race':return ['库存 '+b.stock,'订单 '+b.orders,b.orders>1?'超卖':b.exception?(b.stock?'回滚':'部分提交'):'提交成功'];
 case 'pool':return ['工作线程 '+b.workers,'曾排队 '+b.waiting,'拒绝 '+b.rejected];
 case 'cache':return [b.engine,'回源 '+b.dbReads+' 次','显示 '+b.shown+' 分'];
 case 'hot':return ['请求 '+b.users,'查库 '+b.dbReads+' 次','缓存 '+b.cached+' 分'];
 case 'lease':return ['持有者 '+b.owner,b.thirdEntered?'C 已进入':'C 被拦截'];
 case 'mq':return ['投递 '+b.delivered,'提醒 '+b.notified,'去重 '+b.duplicates];
 case 'outbox':return ['订单 '+b.orders,'待投递 '+b.pending,'通知 '+b.notices];
 }
}
function request(){
 const id=lesson.id,m=current()[0];
 if(id==='get')return [['GET','/api/dishes/'+(m==='missing'?99:1)+'?qty='+(m==='bad'?0:2)]];
 if(id==='post')return [['POST','/api/orders',{dishId:m==='missing'?99:1,qty:m==='bad'?6:2}]];
 if(id==='auth')return [['POST','/api/demo/'+m],['GET','/api/kitchen']];
 if(id==='index')return [['GET','/api/lookup/'+m]];
 return [['POST','/api/lab/'+id+'/'+m+(['hot','race'].includes(id)?'?users='+users:'')]];
}
async function start(){
 if(playing){clearTimeout(timer);playing=false;paused=true;draw();return}
 const resume=paused;
 if(!resume){cancel();phase=0;answer=null;tab=0;}
 const version=runId;
 playing=true;paused=false;draw();
 const tick=()=>{if(version!==runId)return;phase++;if(phase===3)playing=false;draw();if(playing)timer=setTimeout(tick,1950)};
 timer=setTimeout(tick,1550);
 if(resume||!online)return;
 try{
   for(const [method,url,body] of request()){
     const r=await fetch(url,{method,headers:body?{'Content-Type':'application/json'}:{},body:JSON.stringify(body),signal:AbortSignal.timeout(12500)});
     if(version!==runId)return;
     const data=await r.json();
     if(version!==runId)return;
     if(r.status>=500)throw Error('HTTP '+r.status+' · 查看启动窗口日志或 Redis 配置');
     answer={status:r.status,body:data};
   }
 } catch(e){if(version!==runId)return;answer={error:String(e)};tab=2}
 draw();
}
function highlights(m){
 return {get:[1,3,4,5],service:[2,6,7,m==='missing'?10:12],post:[4,2,9,11],insert:[1,2,4,m==='missing'?7:8],
 auth:[3,7,m==='guest'?8:9,m==='staff'?13:m==='guest'?8:10],index:[1,m==='key'?2:3,4,5],
 rollback:[m==='none'?7:1,8,m==='ok'?10:9,m==='none'?8:1],race:[2,7,m==='unsafe'?10:14,m==='unsafe'?18:16],
 lock:[2,4,6,5],pool:[2,5,6,m==='burst'?15:19],cache:[10,14,m==='evict'?8:m==='hit'?6:7,m==='evict'?12:16],
 redis:[6,7,m==='evict'?8:5,6],hot:[3,15,m==='join'?17:18,24],lease:[3,5,m==='unsafe'?6:7,8],mq:[3,7,9,11],outbox:[3,4,5,m==='retry'?17:10]};
}
function color(line){
 if(line.trim().startsWith('//'))return '<i>'+esc(line)+'</i>';
 return esc(line).replace(/&quot;.*?&quot;|@[A-Za-z]+|\b(?:final|if|else|return|int|void|new|public|private|static|try|catch|class|for|throw|boolean|var|true|false|null|while|record|throws)\b|\b\d+\b/g,t=>'<b class="'+(t.startsWith('&')?'str':t.startsWith('@')?'anno':/^\d/.test(t)?'number':'key')+'">'+t+'</b>');
}
let copy='';
function view(t){
 tab=t;
 document.querySelectorAll('.tabs button:not(.tool)').forEach((btn,i)=>btn.classList.toggle('selected',i===tab));
 const code=$('#code'),files=$('#files');
 if(!t){
  const key=lesson.code[source],block=SOURCES[key];
  files.innerHTML=lesson.code.map((k,i)=>`<button class="${source===i?'on':''}" onclick="source=${i};view(0)">${k==='redis'?'Redis 适配器':k==='lock'?'行锁方法':SOURCES[k].file}</button>`).join('');
  copy=block.lines.join('\n');
  const focus=highlights(current()[0])[key]?.[phase]||1;
  code.innerHTML=block.lines.map((line,i)=>`<span class="line ${focus===i+1?'focus':''}"><em>${block.line+i}</em>${color(line)}</span>`).join('');
  $('#caption').textContent='src/main/java/study/'+block.file+'  ·  L'+block.line;
  const f=$('.focus');
  if(f)code.scrollTop=Math.max(0,Math.round((f.offsetTop-code.clientHeight*0.55)/24)*24);
 }else{
  files.textContent=t===1?'HTTP  /  本机实验接口':answer?'本次返回 · '+(answer.status||'连接异常'):'预期结果 · 教学推演';
  copy=t===1?request().map(([m,url,body])=>m+' '+url+(body?'\nContent-Type: application/json\n\n'+JSON.stringify(body,null,2):'')).join('\n\n'):answer?JSON.stringify(answer,null,2):fill(current()[3]).split('|').join('\n')+'\n\n'+(online?'点「运行实验」获取真实响应。':'当前为离线推演，启动 Java 后可获取实际响应。');
  code.innerHTML='<span class="raw">'+esc(copy)+'</span>';
  $('#caption').textContent=t===1?'实验参数随左侧场景变化':'实测与预期分开显示 · '+lesson.engine;
  code.scrollTop=0;
 }
}
async function copyText(btn){
 try{await navigator.clipboard.writeText(copy);btn.textContent='已复制'}
 catch{const r=document.createRange();r.selectNodeContents($('#code'));getSelection().removeAllRanges();getSelection().addRange(r);btn.textContent='Ctrl+C'}
 setTimeout(()=>btn.innerHTML=icon('copy',16),1400);
}
function zoom(){document.body.classList.toggle('zoom');view(tab)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);document.body.classList.remove('zoom')}});
window.onhashchange=()=>{document.body.classList.remove('zoom');openLesson()};
openLesson();
(async()=>{
 try{if(location.protocol.startsWith('http'))online=(await (await fetch('/api/ready',{signal:AbortSignal.timeout(3200)})).text())==='meal-lab'}catch{}
 mode=online?'本地 Java 已连接':'离线推演';
 bar();draw();
})();
