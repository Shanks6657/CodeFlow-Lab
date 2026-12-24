'use strict';
let mapTimer=null,mapIndex=0,flowId='detail',mapFocus=null,returnToMap='#overview';
const flowNow=()=>stackFlows[flowId];
const nodePath=step=>step[0].split(' ');
function pauseMap(){
 clearInterval(mapTimer);mapTimer=null;
 const done=mapIndex===flowNow().steps.length-1;
 if(el('mapPlay'))el('mapPlay').innerHTML=icon(done?'again':'play',15)+(done?'重播':'播放');
}
function toggleMap(){
 if(mapTimer){pauseMap();return}
 if(mapIndex===flowNow().steps.length-1)mapTo(0);
 else if(mapFocus)mapTo(mapIndex);
 el('mapPlay').innerHTML=icon('pause',15)+'暂停';
 mapTimer=setInterval(()=>mapTo(mapIndex+1,false),4800);
}

// 邻接模块直接连线。跨行、跨列时，从卡片之间的留白绕行。
function connector(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,dirX=Math.sign(dx),dirY=Math.sign(dy);
 if(!dx&&!dy)return '';
 if(!dy&&Math.abs(dx)<a.w*1.8)return `M${a.x+dirX*a.w/2} ${a.y}H${b.x-dirX*(b.w/2+2)}`;
 if(!dx&&Math.abs(dy)<a.h*1.8)return `M${a.x} ${a.y+dirY*a.h/2}V${b.y-dirY*(b.h/2+2)}`;
 if(!dy){
   const edge=a.y-a.h/2;
   return `M${a.x} ${edge}V${edge-10}H${b.x}V${edge-2}`;
 }
 if(!dx){
   const dir=a.col===2?-1:1;
   const edge=a.x+dir*a.w/2;
   return `M${edge} ${a.y}H${edge+dir*10}V${b.y}H${edge+dir*2}`;
 }
 const laneX=a.x+dirX*(a.w/2+a.gapX/2);
 const laneY=b.y-dirY*(b.h/2+b.gapY/2);
 return `M${a.x+dirX*a.w/2} ${a.y}H${laneX}V${laneY}H${b.x}V${b.y-dirY*(b.h/2+2)}`;
}
function mapLine(animate){
 const box=el('architecture');
 if(!box)return;
 const rect=box.getBoundingClientRect(),centers={};
 $$('.component').forEach((btn,i)=>{
  const r=btn.getBoundingClientRect();
  centers[btn.dataset.node]={x:r.left+r.width/2-rect.left,y:r.top+r.height/2-rect.top,w:r.width,h:r.height,col:i%3};
 });
 for(const item of Object.values(centers)){
   item.gapX=centers.react.x-centers.ui.x-item.w;
   item.gapY=centers.repo.y-centers.ui.y-item.h;
 }
 const step=flowNow().steps[mapIndex],path=nodePath(step),color=flowKinds[step[1]][1];
 const edges=path.slice(1).map((to,i)=>connector(centers[path[i]],centers[to])).filter(Boolean);
 const guide=[['ui','react'],['react','api'],['api','ctrl'],['ctrl','service'],['service','repo'],['repo','db'],['service','redis'],['db','outbox'],['outbox','mq'],['mq','worker']];
 const svg=el('mapWires');
 svg.innerHTML=`<defs><marker id="head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5 0 10z" fill="${color}"/></marker></defs>`+
   guide.map(([a,b])=>`<path d="${connector(centers[a],centers[b])}" stroke="#b7cbd9" stroke-dasharray="3 3" stroke-width="1.5" fill="none"/>`).join('')+
   edges.map(d=>`<path class="activeEdge" d="${d}" stroke="${color}" stroke-width="2.5" fill="none" stroke-linejoin="round" stroke-dasharray="${step[1]==='push'?'5 3':'none'}" marker-end="url(#head)"/>`).join('');
 if(!animate||motion.matches)return;
 edges.forEach((d,i)=>{
   const point=document.createElementNS('http://www.w3.org/2000/svg','circle');
   point.setAttribute('r','4.5');point.setAttribute('fill',color);point.setAttribute('opacity','0');
   point.style.offsetPath='path("'+d+'")';svg.append(point);
   point.animate([{offsetDistance:'0%',opacity:1},{offsetDistance:'88%',opacity:1},{offsetDistance:'100%',opacity:0}],{
     duration:edges.length===1?950:520,delay:i*520,iterations:edges.length===1?2:1
   });
 });
}
function courseLink(id){
 const idx=lessonIds.indexOf(id);
 return `<a class="courseLink" href="#${id}"><small>${pad(idx+1)}</small>${esc(lessons[idx].name)}${icon('right',15)}</a>`;
}
function componentInfo(id,step){
 const [name,,art,place,desc,links,usualIn,usualOut]=stackNodes[id];
 const passes=s=>nodePath(s).includes(id);
 const target=Object.entries(stackFlows).find(([,f])=>f.steps.some(passes));
 const other=target&&target[0]!==flowId&&!step;
 const jump=other?target[1].steps.findIndex(passes)+1:0;
 const through=!step&&passes(flowNow().steps[mapIndex]);
 const relevant=step&&passes(step)&&nodePath(step).includes('ws')?'freshui':
    ['ui','react'].includes(id)?{detail:'detailui',publish:'publishui',grab:'grabui'}[flowId]:null;
 const reading=[...new Set([relevant,...links.split(' ')].filter(Boolean))].slice(0,4);
 el('mapDetails').innerHTML=`<div class="moduleInfo">
 <div class="place">${picture(art)}<div><h2>${esc(name)}</h2><span>${esc(place)}</span></div></div>
 <p>${esc(desc)}</p>
 <dl class="handoff"><dt>输入</dt><dd>${esc(step?step[5]:usualIn)}</dd><dt>输出</dt><dd>${esc(step?step[6]:usualOut)}</dd></dl>
 ${step?'':`<div class="otherFlow">${through?'本步的数据经过这里，箭头指向下一站。':'这条流程未经过该组件。'}${other&&!through?`<a href="#flow/${target[0]}/${jump}">在「${target[1].label}」中查看 ${icon('right',13)}</a>`:''}</div>`}
 </div><div class="mapLessons">${liveState()}<h3>到代码里看</h3>${reading.map(courseLink).join('')}</div>`;
}
function nodeClick(id){
 const steps=flowNow().steps;
 const next=steps.findIndex((s,i)=>i>mapIndex&&nodePath(s).at(-1)===id);
 const first=steps.findIndex(s=>nodePath(s).at(-1)===id);
 if(first>=0){mapTo(next>=0?next:first);return}
 const via=steps.findIndex(s=>nodePath(s).includes(id));
 if(via>=0)mapTo(via);
 pauseMap();mapFocus=id;
 $$('.component').forEach(btn=>btn.classList.toggle('previewNode',btn.dataset.node===id));
 componentInfo(id,null);
}
function mapTo(index,manual=true){
 if(!el('architecture'))return;
 const {steps}=flowNow();
 mapIndex=Math.max(0,Math.min(steps.length-1,index));
 if(manual||mapIndex===steps.length-1)pauseMap();
 const step=steps[mapIndex],path=nodePath(step),current=path.at(-1);
 const [,kind,title,value,story]=step,[phase,color]=flowKinds[kind];
 mapFocus=null;
 $$('.component').forEach(b=>{
   const id=b.dataset.node;
   b.setAttribute('aria-pressed',String(id===current));
   b.classList.remove('previewNode');
   b.classList.toggle('through',path.includes(id)&&id!==current);
 });
 $('.mapMain').style.setProperty('--flow-color',color);
 el('stepCount').textContent=pad(mapIndex+1)+' / '+steps.length;
 el('mapPrev').disabled=mapIndex===0;el('mapNext').disabled=mapIndex===steps.length-1;
 el('phase').textContent=phase;
 const route=path.map(id=>stackNodes[id][0]).join(' → ');
 el('mapCaption').innerHTML=`<div><h3>${esc(title)}</h3><code>${esc(value)}</code></div><p>${esc(story)}</p>`;
 el('mapRoute').textContent=route;
 componentInfo(current,step);
 $$('.mapProgress button').forEach((b,i)=>{
   b.className=i===mapIndex?'active':i<mapIndex?'passed':'';
   b.setAttribute('aria-current',i===mapIndex?'step':'false');
 });
 mapLine(true);
 returnToMap='#flow/'+flowId+'/'+(mapIndex+1);
 // 跟随播放更新当前历史记录，浏览器的“后退”仍然能直接返回上一个页面。
 if(location.hash!==returnToMap){
   try{history.replaceState(history.state,'',returnToMap)}catch{}
 }
}

// 记录起效的步骤号。回退、跳步和复制链接时都能直接还原这一刻的状态。
const milestones={
 detail:[['页面','缓存','可用动作'],
  [1,'打开链接','待查询','待加载'],[2,'加载中','待查询','待加载'],[6,'加载中','命中','待计算'],
  [9,'读到记录','命中','待计算'],[11,'已组装','命中','GRAB'],[13,'更新状态','命中','GRAB'],[14,'¥8.50','命中','抢单']],
 publish:[['个人余额','本次托管','事务'],
  [1,'¥20.00','¥0.00','未开始'],[5,'¥20.00','¥0.00','已开启'],[7,'¥11.50','¥0.00','未提交'],
  [8,'¥11.50','¥8.50','未提交'],[10,'¥11.50','¥8.50','已提交']],
 grab:[['同学 42','同学 43','名额'],
  [1,'可抢','可抢','空闲'],[2,'提交中','提交中','空闲'],[6,'处理中','处理中','空闲'],[8,'预占','冲突','临时占位'],
  [9,'预占','未抢中','临时占位'],[10,'写入中','未抢中','未提交'],[12,'抢中','未抢中','已占 1/1'],[16,'待确认','未抢中','已占 1/1']],
 meal:[['库存','订单 81','小票'],
  [1,'1 份','未创建','未创建'],[9,'0 份','已提交','待投递'],[13,'0 份','已提交','队列中'],[14,'0 份','已提交','待确认'],[15,'0 份','已提交','已确认']]
};
function liveState(){
 const [fields,...states]=milestones[flowId];
 const values=states.findLast(row=>row[0]<=mapIndex+1);
 return `<div class="liveState" aria-label="本步业务状态">${fields.map((k,i)=>`<span>${k}<b>${values[i+1]}</b></span>`).join('')}</div>`;
}
function overview(route=''){
 const [,key,number]=route.match(/^flow\/([a-z]+)(?:\/(\d+))?$/)||[];
 flowId=Object.hasOwn(stackFlows,key)?key:'detail';
 position=-1;lesson=null;selected=-1;mapIndex=0;
 const {steps,subject,note,label}=flowNow();
 document.title=label+' · 全栈技术总览';
 landingHeader('overview');
 const symbols={detail:'search',publish:'file',grab:'users',meal:'box'};
 const used=new Set(steps.flatMap(nodePath));
 el('reader').innerHTML=`<section class="mapIntro">
 <h1>全栈技术总览</h1>
 <nav class="flowTabs" aria-label="选择业务演示">${Object.entries(stackFlows).map(([id,f])=>
    `<a href="#flow/${id}/1" data-flow="${id}" aria-current="${id===flowId?'page':'false'}">${picture(symbols[id])}${f.label}</a>`).join('')}</nav></section>
 <div class="mapGrid"><section class="studio mapMain">
 <div class="flowhead"><h2>${esc(subject)}<span id="phase"></span></h2><div class="transport">
 <button id="mapPrev" title="上一步 ←" aria-label="上一步">${icon('back')}</button><span id="stepCount"></span><button id="mapNext" title="下一步 →" aria-label="下一步">${icon('next')}</button><button id="mapPlay"></button></div></div>
 <div id="architecture"><svg id="mapWires" aria-hidden="true"></svg>
 ${stackRows.map(([row,keys],i)=>`<div class="stackRow lane${i}"><span class="laneName">${row}</span>
 ${keys.map(k=>{
   const [name,role,art]=stackNodes[k];
   return `<button class="component${used.has(k)?'':' elsewhere'}" data-node="${k}" title="${used.has(k)?'定位到相关步骤':'本流程未经过，点击查看职责'}">${picture(art)}<span><b>${name}</b><small>${role}</small></span></button>`;
 }).join('')}</div>`).join('')}</div>
 <div class="mapKey"><b id="mapRoute"></b><div>${Object.values(flowKinds).map(([name,color])=>`<span style="--key:${color}">${name}</span>`).join('')}</div></div>
 <div id="mapCaption" aria-live="polite"></div>
 <div class="mapProgress" role="group" aria-label="定位业务步骤">${steps.map((s,i)=>`<button title="${i+1} · ${esc(s[2])}" aria-label="第 ${i+1} 步 ${esc(s[2])}"></button>`).join('')}</div></section>
 <aside id="mapDetails" aria-label="组件职责和输入输出"></aside></div>
 <div class="mapNote"><p><b>示意流程</b> ${esc(note)}</p><a href="#module/front">打开前端联调 ${icon('right',15)}</a></div>`;
 $$('.component').forEach(b=>b.onclick=()=>nodeClick(b.dataset.node));
 $$('.mapProgress button').forEach((b,i)=>b.onclick=()=>mapTo(i));
 el('mapPrev').onclick=()=>mapTo(mapIndex-1);el('mapNext').onclick=()=>mapTo(mapIndex+1);
 el('mapPlay').onclick=toggleMap;
 window.scrollTo(0,0);
 mapTo(Number(number||1)-1);
}
window.addEventListener('resize',()=>mapLine(false));
