import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const wait=t=>new Promise(r=>setTimeout(r,t));
const dir=path.resolve('target/browser-'+Date.now());
const edge=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless','--no-first-run','--disable-gpu','--disable-background-networking','--disable-component-update','--disable-sync','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{windowsHide:true,stdio:'ignore'});
let ws,counter=0,handlers={},errors=[];
try {
for(let i=0;i<90&&!fs.existsSync(dir+'/DevToolsActivePort');i++)await wait(120);
const port=fs.readFileSync(dir+'/DevToolsActivePort','utf8').split('\n')[0].trim();
let tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
ws=new WebSocket(tabs.find(x=>x.type==='page').webSocketDebuggerUrl);
await new Promise(r=>ws.onopen=r);
ws.onmessage=e=>{let j=JSON.parse(e.data);if(j.id){handlers[j.id]?.(j.result);delete handlers[j.id]}if(j.method==='Runtime.exceptionThrown')errors.push(j.params.exceptionDetails.exception?.description)};
const send=(method,params={})=>new Promise(r=>{let id=++counter;handlers[id]=r;ws.send(JSON.stringify({id,method,params}))});
const js=async(expression)=>{let v=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(v.exceptionDetails)throw Error(v.exceptionDetails.exception.description);return v.result.value};
const size=(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<500,deviceScaleFactor:1});
const shot=async n=>fs.writeFileSync('target/'+n+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
await send('Runtime.enable');await send('Page.enable');await size(1440,930);

const online='http://127.0.0.1:18731/#get';
const offline=pathToFileURL(path.resolve('web/index.html')).href;
async function open(url,id){
 await send('Page.navigate',{url});
 await wait(620);
 console.log(url,await js('document.title'),errors);
 assert.equal(await js('typeof lesson!=="undefined" && (lesson?.id || (el("architecture") && "overview"))'),id);
}
await open(online.split('#')[0],'overview');
await shot('architecture');
const visibleItems=()=>js("$$('#chapterNav .chapterLinks a').filter(a=>a.getClientRects().length).map(a=>a.hash.slice(1))");
const click=async sel=>{await js(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});if(!b?.getClientRects().length)throw Error('Hidden control '+${JSON.stringify(sel)});b.click()})()`);await wait(125)};
assert.deepEqual(await js("[$$('.component').length,$$('.moduleTabs a').length,$$('.groupBtn').length]"),[12,7,6]);
assert.deepEqual(await visibleItems(),[]);
await click('#nav-db button');assert.equal((await visibleItems()).length,12);
await click('#nav-redis button');assert.equal((await visibleItems()).length,12);
await click('#nav-redis button');assert.deepEqual(await visibleItems(),[]);
await click('#closeNav');
assert.equal(await js("compact()&&el('sidebar').offsetWidth===70"),true);
await send('Page.reload');await wait(520);
assert.equal(await js('compact()'),true);
await click('#nav-redis button');assert.equal((await visibleItems()).length,12);
assert.equal(await js('compact()'),false);
await click('#nav-redis button');
for(const [module,amount] of [['web',12],['db',12],['redis',12],['concurrency',12],['mq',8],['front',6]]){
  await click('.moduleTabs a[data-module="'+module+'"]');
  assert.equal(await js("$$('.courseGrid a').length"),amount);
}
async function checkFront(file=false){
  const settled=async ()=>{
    for(let i=0;i<75;i++){
      if(await js("el('frontLab')?.getAttribute('aria-busy')==='false'"))return;
      await wait(60);
    }
    throw Error('No response to the teaching request');
  };
  const verify=async viewer=>{
    await settled();
    const fields=await js("JSON.parse(el('rawDetail').textContent)");
    assert.deepEqual(fields,await js("offlineDetail('"+viewer+"')"));
    assert.equal(fields.data.id,'123');assert.equal(fields.data.rewardCents,'850');
    const label=viewer===7?'取消并退款':'抢单';
    assert.equal(await js("$('#cardPreview span').textContent"),label);
    assert.equal(await js("$('#cardPreview b').textContent"),'¥8.50');
    assert.equal(await js("el('wireStatus').textContent"),file?'样例 · OK':'HTTP 200 · OK');
  };
  await verify(42);
  if(!file){await wait(330);await shot('front-main')}
  await click('#reviewAI summary');
  await click('button[data-viewer="7"]');await verify(7);
  assert.ok(await js("el('auditVerdict').textContent.includes('CANCEL')"));
  if(!file){await wait(330);await shot('front-review')}
  await click('#sendDetail');await verify(7);
  await click('button[data-viewer="42"]');await verify(42);
  await click('#reviewAI summary');
  if(!file){
    const results=await js("Promise.all([fetch('/api/errands/888').then(r=>r.json()).then(x=>x.code),fetch('/api/errands/123',{headers:{'X-Lab-Viewer':'88'}}).then(r=>r.status)])");
    assert.deepEqual(results,['ERRAND_NOT_FOUND',400]);
    assert.ok(await js("performance.getEntriesByType('resource').filter(r=>r.name.endsWith('/api/errands/123')&&r.initiatorType==='fetch').length>=4"));
  }
}
await checkFront();
await click('.courseGrid a[href="#publishui"]');
assert.equal(await js("lesson.id"),'publishui');
await js("seek(6,1)");await wait(390);await shot('front-code');
await click('.toSource a[href="#module/front"]');
await click('.moduleTabs a[data-module="overview"]');
for(const [id,count] of [['detail',14],['publish',15],['grab',16],['meal',15]]){
 await click('.flowTabs a[data-flow="'+id+'"]');
 assert.equal(await js("flowId"),id);
 assert.equal(await js("flowNow().steps.length"),count);
 const issues=await js(`flowNow().steps.flatMap((s,i)=>{
   mapTo(i);
   const path=nodePath(s);
   const io=$$('#mapDetails dd').map(t=>t.textContent);
   if($('#mapDetails h2').textContent!==stackNodes[path.at(-1)][0]||!el('mapCaption').textContent.includes(s[2])||
     !el('mapCaption').textContent.includes(s[3])||io[0]!==s[5]||io[1]!==s[6]||
     $$('.activeEdge').length!==path.length-1||$$('.activeEdge').some(p=>!p.getTotalLength())||
     $$('.mapProgress .active').length!==1||$$('.liveState b').length!==3||
     $$('#mapDetails .courseLink').some(a=>!lessonIds.includes(a.hash.slice(1)))||
     $('.component[aria-pressed=true]').dataset.node!==path.at(-1))return [i];
   return [];
 })`);
 assert.deepEqual(issues,[],id);
 assert.equal(await js("el('mapNext').disabled"),true);
 await click('#mapPrev');assert.equal(await js("mapIndex"),count-2);
 await click('#mapNext');assert.equal(await js("mapIndex"),count-1);
 await click('#mapPlay');await click('#mapPlay');
 assert.equal(await js("!mapTimer&&mapIndex===0"),true);
 if(id==='publish'){
  await js("mapTo(7)");assert.equal(await js("$('.liveState').textContent.includes('未提交')"),true);
  await shot('stack-publish');
 }
 if(id==='grab'){
  await js("mapTo(7)");await wait(220);await shot('stack-grab');
  await js("mapTo(13)");await wait(180);await shot('stack-push');
  await click('.courseLink[href="#freshui"]');await click('.crumb a');
  assert.equal(await js("flowId==='grab'&&mapIndex===13"),true);
 }
}
await click('.flowTabs a[data-flow="detail"]');
await click('.component[data-node="mq"]');assert.equal(await js("$('#mapDetails h2').textContent"),'RabbitMQ');
await click('.component[data-node="redis"]');await click('#mapPlay');await click('#mapPlay');
assert.equal(await js("!mapTimer && $('#mapDetails h2').textContent"),'Redis');
await shot('archredis');
await js("$('#mapDetails a').click()");await wait(240);
assert.equal(await js("lesson.id"),'cache');
assert.equal((await visibleItems()).length,12);
await click('#star');await click('.savedLink');
assert.deepEqual(await js("$$('.courseGrid a').map(a=>a.hash)"),['#cache']);
await click('.courseGrid a[href="#cache"]');await click('#star');
assert.equal(await js("el('savedCount').textContent"),'0');
await js("el('courseFilter').value='RowMapper';el('courseFilter').dispatchEvent(new Event('input'))");
assert.ok((await visibleItems()).includes('rowmap'));
await js("el('courseFilter').value='xyz00000';el('courseFilter').dispatchEvent(new Event('input'))");
assert.equal(await js("el('navEmpty').hidden"),false);
await js("el('courseFilter').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))");
assert.equal((await visibleItems()).length,12);
assert.ok((await visibleItems()).includes('cache'));
await js("$('.mapLink').click()");await wait(300);
assert.equal(await js("!!el('architecture')"),true);
await click('.moduleTabs a[data-module="web"]');await click('.courseGrid a[href="#layers"]');
assert.equal(await js("lesson.id"),'layers');await shot('layers');
assert.deepEqual(await js("Array.from({length:6},(_,i)=>{seek(3,i);return displayLine})"),[3,5,6,6,7,3]);
await js("el('courseFilter').value='RDB';el('courseFilter').dispatchEvent(new Event('input'));$('nav a[href=\"#cache\"]').click()");
await wait(240);assert.equal(await js("lesson.id"),'cache');
assert.equal(await js("$('.interview summary').click();$('.interview details').open&&$('.interview details p').textContent.includes('AOF')"),true);
await js("location.hash='#retry'");await wait(210);await js('seek(3,1)');await wait(300);await shot('retry');
await open(online,'get');

const point=async locator=>js(`(()=>{const r=(${locator}).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
const hover=async locator=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',...await point(locator)});await wait(100)};
const change=async id=>{await js("if(location.hash==='#"+id+"')loadLesson();else location.hash='#"+id+"'");await wait(200);assert.equal(await js("lesson?.id||'overview'"),id)};
const key=async key=>send('Input.dispatchKeyEvent',{type:'keyDown',key,code:key});
const data=async()=>js("[$('.row.chosen').dataset.line, ...$$('.vvalue').map(el=>el.textContent)]");
await shot('engine-start');
await hover("$$('.row')[6].querySelector('.call')");
assert.equal(await js("!el('wordTip').hidden&&el('wordTip').textContent.includes('calculate')"),true);
await js("el('play').click()");assert.equal(await js("mode"),'idle');
await wait(1550);assert.equal(await js("segment"),0);
await js("el('next').click()");
assert.deepEqual(await data(),['10','A','3','3','—']);
assert.equal(await js("$('.waiting').dataset.line"),'7');
await wait(1100);await shot('engine-word');
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:2,y:3});await wait(60);
await shot('engine-call');
await key('ArrowRight');assert.deepEqual(await data(),['11','A','3','3','—']);
await key('ArrowRight');assert.deepEqual(await data(),['7','A','3','—','60']);
await key('ArrowLeft');assert.deepEqual(await data(),['11','A','3','3','—']);
await js("$('#callflow button').click()");assert.equal(await js('segment'),0);
await js("el('lineNext').click()");assert.equal(await js("displayLine"),8);
await js("el('linePrev').click()");assert.deepEqual(await data(),['7','A','3','—','60']);
await js("el('reset').click()");assert.equal(await js("selected"),3);
await js("el('speed').click();el('pace').value=1.7;el('pace').dispatchEvent(new Event('input'))");
assert.equal(await js("speed"),1.7);await js("$('#rates button[data-speed=\"1\"]').click()");
await change('cache');
await hover("$$('.row')[4].querySelector('.call')");
assert.equal(await js("el('label').textContent"),'get("car:7")');
assert.equal(await js("el('wordTip').textContent.includes('Lettuce')"),true);
await js("el('play').click();el('next').click()");assert.equal(await js("el('label').textContent"),'GET car:7');
await key('ArrowRight');assert.equal((await data()).at(-1),'—');assert.equal(await js("el('label').textContent"),'B12');
await key('ArrowRight');assert.equal((await data()).at(-1),'B12');
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:4,y:5});
await wait(1140);await shot('engine-redis');
await js("go(0);interval=65;play()");await wait(900);
assert.equal(await js("!auto&&selected===lesson.path.at(-1)"),true);
await js("interval=4400");
await change('aside');await js("seek(5,0);el('fast').click()");await wait(320);
assert.equal(await js("+el('time').value>0"),true);
await js("el('fast').click();el('time').value=60;el('time').dispatchEvent(new Event('input'))");
assert.equal(await js("$$('#internal tbody tr').length===1&&$('#internal tbody').textContent.includes('星空')&&!$('#internal tbody').textContent.includes('Redis')"),true);
await js("el('fast').click()");assert.equal(await js("$$('#internal tbody tr').length"),2);
await change('tx');await js("seek(5,1)");
assert.deepEqual(await js("$$('tbody td:nth-child(2)').map(td=>td.dataset.now)"),['10','0']);
await key('ArrowLeft');assert.deepEqual(await js("$$('tbody td:nth-child(2)').map(td=>td.dataset.now)"),['7','3']);
await change('lease');await js("seek(11,0)");
for(const line of [7,8,9,11]){
 await key('ArrowRight');
 assert.equal(await js('displayLine'),line);
 assert.equal(await js("!!$('#internal .empty')"),line===9||line===11);
}
await change('mq');await js('seek(4,1)');
assert.equal(await js("$('.queueTrack .active').textContent"),'待确认');
await js("seek(9,0)");assert.equal(await js("$('.queueTrack .active').textContent"),'已确认');
const check=await js(`(()=>{
 let lines=0,count=0,segments=0,words=0;
 for(const id of lessonIds){
  renderPage(id);
  const rows=$$('.row');
  if(frontSources[id]){
    if(!$('.toSource')||$$('.toSource a').some(a=>!lessonIds.includes(a.hash.slice(1))&&a.hash!=='#module/front'))throw Error(id+' related links');
    if(!['ts','tsx'].includes(unitTerms.get(id).language))throw Error(id+' file');
  }
  if(lesson.id!==id||rows.length!==lesson.lines.length||lesson.nodes.length!==4)throw Error(id);
  for(const [i,row] of rows.entries()){
   const n=i+1;if(!$('.interview').textContent.includes(lesson.qa[1]))throw Error(id+' interview');
   row.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));
   const [src,title,grammar,meaning,a,b,payload,states]=lesson.lines[i];
   if(![src,title,grammar,meaning,payload,...states].every(x=>typeof x==='string'&&x.length>0))throw Error(id+' missing text '+i);
   if(selected!==n||!row.classList.contains('chosen')||row.querySelector('code').textContent!==src||el('headline').textContent!==title||el('grammar').textContent!==grammar||el('meaning').textContent!==meaning)throw Error(id+' hover '+n);
   for(const span of row.querySelectorAll('.word')){
     span.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));
     const word=wordData.get(span);
     if(!word.tip||!word.tag||el('wordTip').hidden||$('#wordTip p').textContent!==word.tip||$('#wordTip b').textContent!==word.tag||$('#wordTip code').textContent!==word.s)throw Error(id+' token '+n);
     span.dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'}));words++;
   }
   const hops=hopsFor(n);
   for(const [j,hop] of hops.entries()){
     seek(n,j);
     const [start,end,text,data=states]=hop;
     const [values,cells]=frameAt(n,j);
     if(!lesson.nodes[start]||!lesson.nodes[end]||!text||data.length!==4||el('label').textContent!==text||!$('.a'+end+'.to')||!$$('.actor span').every((v,k)=>v.textContent===data[k]))throw Error(id+' hop '+n+'/'+j);
     const eq=(arr,b)=>JSON.stringify(arr)===JSON.stringify(b);
     if(!eq($$('.vvalue').map(x=>x.textContent),values.map(x=>x??'—'))||!eq($$('td[data-now]').map(x=>x.dataset.now),cells.flat()))throw Error(id+' data '+n+'/'+j);
     segments++;
   }
   lines++;
  }
  seek(lesson.path[0],0);
  for(let n of lesson.path)for(let i=0;i<hopsFor(n).length;i++){
    if(selected!==n||segment!==i)throw Error(id+' forward '+n+'/'+i);
    if(!atEnd())move(1);
    count++;
  }
  for(let n of [...lesson.path].reverse())for(let i=hopsFor(n).length-1;i>=0;i--){
    if(selected!==n||segment!==i)throw Error(id+' rewind '+n+'/'+i);
    if(i||stepIndex)move(-1);
  }
 }
 return {lessons:lessons.length,lines,count,segments,words};
})()`);
console.log('Covered',check);
for(const [w,h] of [[1280,720],[1160,900],[980,860],[768,844],[390,844],[360,780],[320,720]]){
 await size(w,h);await wait(60);
 await change('overview');assert.equal(await js("document.documentElement.scrollWidth<=innerWidth+1&&!!el('architecture')"),true);
 if(w===390||w===1280)await shot('map'+w);
 const badFlows=await js(`Object.keys(stackFlows).filter(id=>{
  overview('flow/'+id+'/1');
  return document.documentElement.scrollWidth>innerWidth+1||$$('.component').some(b=>b.scrollWidth>b.clientWidth+1);
 })`);
 assert.deepEqual(badFlows,[],'map width '+w);
 await js("renderPage('module/front')");await wait(410);
 if(w===390||w===1280)await shot('front'+w);
 await click('#frontBasics summary');await click('#responseDetail summary');await click('#reviewAI summary');
 assert.equal(await js("document.documentElement.scrollWidth<=innerWidth+1"),true,'front details '+w);
 assert.deepEqual(await js("catalog.filter(g=>{renderPage('module/'+g.id);return document.documentElement.scrollWidth>innerWidth+1}).map(g=>g.id)"),[]);
 await change('overview');
 if(w===390){
  await click('#menu');await click('#nav-redis .groupBtn');
  assert.equal((await visibleItems()).length,12);
  await click('#links-redis a[href="#cache"]');
  assert.equal(await js("lesson.id==='cache'&&!document.body.classList.contains('menu')&&!document.querySelector('main').inert"),true);
  await click('#menu');await key('Escape');
  assert.equal(await js("!document.body.classList.contains('menu')&&!document.querySelector('main').inert"),true);
 }
 if(w===1280){
  await click('#closeNav');assert.equal(await js("compact()"),true);
  await key('/');assert.equal(await js("!compact()&&document.activeElement===el('courseFilter')"),true);
  await click('#nav-db button');
  assert.equal(await js("$$('.groupBtn span').every(s=>s.offsetHeight<=25)"),true);
  await js("el('chapterNav').scrollTop=135");
  assert.equal(await js("Math.abs($('#nav-db button').getBoundingClientRect().top-el('chapterNav').getBoundingClientRect().top)<2"),true);
  await click('#nav-db button');assert.deepEqual(await visibleItems(),[]);
 }
 const overflow=await js(`lessonIds.filter(id=>{renderPage(id);if(lesson?.id!==id)throw Error(id);return document.documentElement.scrollWidth>innerWidth+1})`);
 console.log(w,'overflow',overflow);
 assert.deepEqual(overflow,[]);
 if(w===1280){await change('tx');await js("seek(5,1)");await wait(400);await shot('engine-tx')}
 if(w===390){
  await change('cache');await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  const pos=await point("$$('.row')[4].querySelector('.call')");
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pos]});
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(300);
  assert.equal(await js('selected'),5);
  assert.equal(await js("!el('wordTip').hidden"),true);
  assert.equal(await js("(()=>{const t=el('wordTip').getBoundingClientRect(),w=$('.inspecting').getBoundingClientRect();return t.left>=0&&t.right<=innerWidth&&(t.bottom<=w.top||t.top>=w.bottom)})()"),true);
  await shot('engine-mobile');
 }
}
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
await change('cache');await js("go(4)");assert.equal(await js("el('label').textContent"),'spot = B12');
await open(offline,'overview');
await click('.flowTabs a[data-flow="grab"]');
await click('#mapNext');
assert.equal(await js("flowId==='grab'&&mapIndex===1"),true);
await click('.moduleTabs a[data-module="front"]');await checkFront(true);
await open(offline+'#tx','tx');await js("el('next').click()");assert.equal(await js('stepIndex'),1);
assert.deepEqual(errors,[]);
console.log('PASS');
} finally {
 // Edge may hand off to a second process. Ask the browser itself to exit.
 if(ws?.readyState===WebSocket.OPEN){
   const closed=new Promise(resolve=>ws.addEventListener('close',resolve,{once:true}));
   ws.send(JSON.stringify({id:++counter,method:'Browser.close'}));
   await Promise.race([closed,wait(1500)]);
 }
 ws?.close();
 if(edge.exitCode===null)edge.kill();
}
