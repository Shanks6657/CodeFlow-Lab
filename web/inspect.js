'use strict';
// 静态源码、一次语句的多段传递和方法内部行号分别记录。
const calls={
  layers:{3:{lines:[3,5,6,6,7,3],names:['调用','传参','查库','取值','计算','响应'],
   details:['控制器拿到 id = 7，准备调用积分服务。','服务收到参数 7，控制器等待结果。','仓储接收编号 7，查询基础积分。','仓储返回 3。现在 base 才有值。','服务把 3 乘以 2，返回 6，数据库仍保存 3。','回到控制器第 3 行，Spring 把 6 写入响应。']}},
  get:{7:{lines:[7,10,11,7],names:['发起调用','传入参数','返回结果','完成赋值'],
   details:['quote 传出 count 的值 3，total 还在等结果。','calculate 收到 n = 3。调用处的 count 仍是 3。','calculate 将 60 交给 quote，随后参数 n 离开作用域。','回到第 7 行。total 接住 60，现在可以拼出响应文字。']}},
  lease:{11:{lines:[11,7,8,9,11],names:['发送','读取','核对','删除','返回'],
   details:['Java 把脚本、一个键和编号 A7 发给 Redis。','Redis 运行脚本，读出锁中保存的 A7 给 v。','Redis 比较锁记录和程序传来的编号，确认二者都是 A7。','编号相同，脚本删除自己的锁，返回删除的键数。','Java 收到整数 1，Redis 中已经没有这条锁记录。']}}
};
function hopsFor(n){
 return window.ROUTES[lesson.id]?.[n]||[lesson.lines[n-1].slice(4)];
}
function frameAt(n,i){
 const frames=window.SNAPSHOTS[lesson.id].frames;
 return i<hopsFor(n).length-1?frames[n+'.'+(i+1)]:frames[n];
}
function beforeFrame(n,i){
 if(i>0)return frameAt(n,i-1);
 const j=lesson.path.indexOf(n);
 const previous=j>0?lesson.path[j-1]:j<0?n-1:0;
 return window.SNAPSHOTS[lesson.id].frames[previous]||[[],[]];
}
const wordData=new WeakMap();
let focusedWord=null;
function decorateWords(){
 for(const row of $$('.row')){
   const n=Number(row.dataset.line);
   const code=row.querySelector('code');
   for(const token of window.lexLine(lesson.id,n,lesson.lines[n-1][0])){
     if(!token.tag){code.append(token.s);continue}
     const span=document.createElement('span');
     span.className='word '+token.kind;
     span.textContent=token.s;
     wordData.set(span,token);
     span.onpointerenter=e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')wordHint(span)};
     span.onpointerleave=e=>{if(e.pointerType!=='touch'&&focusedWord===span)clearWord()};
     code.append(span);
   }
 }
}
function clearWord(){
 focusedWord?.classList.remove('inspecting');
 focusedWord=null;
 el('wordTip').hidden=true;
 $$('.vrow.matching').forEach(x=>x.classList.remove('matching'));
}
function wordHint(span){
 if(!span?.isConnected)return;
 clearWord();
 focusedWord=span;
 const {s,tag,tip}=wordData.get(span);
 const node=el('wordTip');
 const variable=$$('.vrow').find(row=>row.dataset.var===s);
 const val=variable?.querySelector('.vvalue')?.textContent;
 if(variable)variable.classList.add('matching');
 node.innerHTML='<div><code>'+esc(s)+'</code><b>'+esc(tag)+'</b></div><p>'+esc(tip)+'</p>'+
   (variable&&val!=='—'?'<small>此刻的值或状态　'+esc(val)+'</small>':'');
 span.classList.add('inspecting');
 node.hidden=false;
 const rect=span.getBoundingClientRect();
 const left=Math.max(9,Math.min(innerWidth-node.offsetWidth-14,rect.left-12));
 const above=rect.top-node.offsetHeight-11;
 const top=above>10?above:Math.min(innerHeight-node.offsetHeight-10,rect.bottom+10);
 node.style.left=left+'px';node.style.top=Math.max(6,top)+'px';
}
function readWord(direction){
 const words=$$('.row.chosen .word');
 const index=words.indexOf(focusedWord);
 if(words.length){
   const word=words[index===-1?(direction>0?0:words.length-1):(index+words.length+direction)%words.length];
   wordHint(word);
 }
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.word'))clearWord()});
window.addEventListener('scroll',clearWord,{passive:true});
function comparison(old,value){
 const text=esc(value??'—');
 if(old!=null&&old!==value&&value!=null&&/^\d+$/.test(old)&&/^\d+$/.test(value)){
  return '<del>'+esc(old)+'</del> → '+text;
 }
 return text;
}
function stateTable(headers,rows,prior){
 const head=headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('');
 const body=rows.map((row,r)=>{
   const prev=prior.find(v=>v[0]===row[0])||(rows.length===1&&prior.length===1?prior[0]:[]);
   return '<tr>'+row.map((v,j)=>{
     const changed=v!==prev[j];
     return '<td class="'+(changed?'fresh':'')+'" data-now="'+esc(v)+'">'+comparison(prev[j],v)+'</td>';
   }).join('')+'</tr>';
 }).join('');
 return '<table class="state-table"><thead><tr>'+head+'</tr></thead><tbody>'+(body||'<tr><td class="empty" colspan="'+headers.length+'">暂无记录</td></tr>')+'</tbody></table>';
}
function variables(def,values,prev){
 const rows=def.vars.map(([name,type,usage],i)=>{
   const changed=values[i]!=null && values[i]!==prev[i];
   const missing=values[i]==null;
   return '<div class="vrow '+(missing?'idle':changed?'fresh':'')+'" data-var="'+esc(name)+'"><div><strong>'+
      esc(name)+'</strong><small>'+esc(type)+'</small><span>'+esc(usage)+'</span></div><code class="vvalue">'+esc(values[i]??'—')+'</code></div>';
 }).join('');
 const title={tx:'事务状态',rowlock:'两个连接',index:'查询进度'}[lesson.id]||'变量与取值';
 const count=def.vars.length?'<small>第 '+displayLine+' 行</small>':'';
 el('vars').innerHTML='<h3>'+icon('code',16)+title+count+'</h3>'+rows;
}
function callDiagram(start,n,hop){
 const info=calls[lesson.id]?.[start];
 let phase=info?hop:lesson.id==='get'?({10:1,11:2,12:3})[n]:undefined;
 const group=info||calls[lesson.id]?.[7];
 el('callflow').hidden=phase===undefined;
 const caller=$$('.row')[start-1];
 $$('.row.waiting').forEach(row=>row.classList.remove('waiting'));
 el('trace')?.remove();
 if(phase===undefined)return;
 const root=el('callflow');
 root.innerHTML='<div>'+group.names.map((s,i)=>'<button class="'+(phase===i?'now':phase>i?'done':'')+'" data-phase="'+i+'">'+s+'</button>').join('')+'</div><p>'+group.details[phase]+'</p>';
 root.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>seek(info?start:7,i));
 const back=info&&phase===group.lines.length-1;
 if(info&&(n!==start||back)){
    if(!back)caller.classList.add('waiting');
    const target=$$('.row')[(back?info.lines[phase-1]:n)-1],list=el('listing');
    const y=row=>row.offsetTop+row.offsetHeight/2;
    const y1=y(back?target:caller),y2=y(back?caller:target);
    const elTrace=document.createElement('div');
    elTrace.id='trace';
    if(back)elTrace.classList.add('back');
    elTrace.style.top=Math.min(y1,y2)+'px';
    elTrace.style.height=Math.abs(y2-y1)+'px';
    if(y2<y1)elTrace.classList.add('up');
    list.append(elTrace);
 }
}
let clockTimer;
function stopClock(){
 clearInterval(clockTimer);
 clockTimer=null;
 if(el('fast'))el('fast').textContent=el('time').value==='60'?'复位':'快进';
}
// 时间轴只推进这份缓存的寿命。离开当前代码行时回到该行的时间点。
function connectClock(rows,headers){
 const input=el('time'),button=el('fast');
 const update=()=>{
   const left=60-Number(input.value);
   const table=el('internal').querySelector('tbody');
   const record=table.rows[1];
   el('remain').textContent=left?'剩 '+left+' 秒':'已过期';
   el('clockNote').textContent=left?'拖动模拟时间，只改变缓存副本的有效期。':'book:3 已过期。数据库里仍有《星空》。';
   $('.a2 .actorText span').textContent=left?'星空 · '+left+' 秒':'book:3 已过期';
   if(selected===5)el('label').textContent=left===60?'星空 · 60 秒':'写入时为 60 秒';
   if(!left){
     record?.remove();
     stopClock();
   }else{
     if(!record)el('internal').querySelector('table').outerHTML=stateTable(headers,rows,rows);
     el('internal').querySelector('tbody').rows[1].cells[0].textContent='Redis · '+left+'s';
     button.textContent=clockTimer?'暂停':'快进';
   }
 };
 input.oninput=()=>{stop();stopClock();update()};
 button.onclick=()=>{
   stop();
   if(clockTimer){stopClock();return}
   if(input.value==='60'){input.value=0;update();return}
   button.textContent='暂停';
   clockTimer=setInterval(()=>{input.value=Number(input.value)+1;update()},100);
 };
}
function drawState(n,i){
 stopClock();
 const def=window.SNAPSHOTS[lesson.id];
 const [values,rows]=frameAt(n,i);
 const [prev,prior]=beforeFrame(n,i);
 const [kind,title,headers]=def.panel;
 variables(def,values,prev);
 if(lesson.id==='index'){
  const found=n===9||n===7;
  el('vars').innerHTML+='<div class="lookup">'+['编号 2','编号 7','编号 9'].map((s,j)=>'<b class="'+(found&&j===1?'chosen':'')+'">'+s+'</b>').join('')+'</div><p>'+(found?'以主键 7 定位《海底两万里》。':n<6?'准备建立主键索引并写入三本书。':'id 是主键，记录按编号组织。')+'</p>';
 }
 const block=el('internal');
 block.dataset.kind=kind;
 const glyph={redis:'db',cache:'layers',lock:'lock',thread:'cpu',db:'db',web:'route',queue:'box'}[kind];
 let extra='';
 if(lesson.id==='mq'){
    const [ready,waiting]=rows[0];
    const dest=ready==='1'?0:waiting==='1'?1:n>=9?2:-1;
    extra='<div class="queueTrack">'+['待取','待确认','已确认'].map((s,j)=>'<span class="'+(j===dest?'active':'')+'">'+s+'</span>').join('')+
       (dest>=0?'<i style="--slot:'+dest+'">7 号出餐</i>':'<small>空队列</small>')+'</div>';
 }else if(lesson.id==='pool'){
    extra='<div class="workers">'+[0,1].map(j=>{
      const task=n===7?null:rows[j];
      const done=task?.[1]==='已取出';
      const active=task&&!done&&task[1]!=='已提交';
      return '<div class="'+(active?'busy':'')+'"><i></i>线程 '+(j+1)+'<strong>'+(done?'已空闲':task?esc(task[0]):n===7?'已关闭':'待创建')+'</strong></div>';
    }).join('')+'</div>';
 }else if(lesson.id==='lease'&&rows.length){
    const left=rows[0][2].includes('4')?4:5;
    extra='<div class="expiry"><span>租约剩余</span><meter min="0" max="5" value="'+left+'"></meter>'+left+' / 5 秒</div>';
 }else if(lesson.id==='aside'&&n>=5){
    extra='<div class="timeHead"><label for="time">缓存有效期</label><output id="remain">剩 60 秒</output><button id="fast" title="每秒模拟 10 秒">快进</button></div><input type="range" min="0" max="60" value="0" id="time" aria-label="模拟已过去的秒数"><p id="clockNote">拖动模拟时间，只改变缓存副本的有效期。</p>';
 }else if(lesson.id==='rowlock'){
    extra='<div class="ownership">'+icon('mark',14)+(rows[0][2]==='无'?'记录尚未加锁':rows[0][2]==='甲'?'甲持锁 · 乙等待':'甲提交 · 乙获得锁')+'</div>';
 }
 const heading=lesson.id==='index'?(n===7?'返回的书名':n===9?'匹配的图书记录':'book 表'):title;
 block.innerHTML='<h3><span class="miniIcon">'+picture(glyph)+'</span>'+esc(heading)+'</h3>'+
   stateTable(headers,rows,prior)+extra;
 if(el('time'))connectClock(rows,headers);
 callDiagram(n,displayLine,i);
 if(focusedWord)wordHint(focusedWord);
}
