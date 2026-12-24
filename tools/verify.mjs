// Node 22+。在实验室启动后验证各场景，不访问其他服务。
import assert from 'node:assert/strict';
import fs from 'node:fs';
const origin='http://127.0.0.1:18731';
global.window=global;
await import('./legacy/lessons.js');
await import('./legacy/sources.js');
let cookie='';
async function call(path,method='GET',b){
 const r=await fetch(origin+'/api/'+path,{method,headers:{cookie,...(b?{'content-type':'application/json'}:{})},body:b?JSON.stringify(b):undefined,signal:AbortSignal.timeout(10000)});
 const set=r.headers.get('set-cookie');
 if(set)cookie=set.split(';')[0];
 return [r.status,await r.json()];
}
let count=0;
for(const l of LESSONS){
 for(const name of l.code){
  const code=SOURCES[name];
  const file=fs.readFileSync('src/main/java/study/'+code.file,'utf8').split(/\r?\n/);
  code.lines.forEach((s,i)=>assert.equal(file[code.line-1+i].trim(),s.trim()));
 }
 for(const [m,,steps] of l.cases){
  assert.equal(steps.split('|').length,4);
  const id=l.id;
  let result;
  if(id==='get'||id==='post'){
   const x=m==='missing'?99:1;
   const [status,b]=id==='get'?await call('dishes/'+x+'?qty='+(m==='bad'?0:2)):await call('orders','POST',{dishId:x,qty:m==='bad'?6:2});
   assert.equal(status,m==='missing'?404:m==='bad'?400:id==='get'?200:201);
   if(m==='ok')assert.equal(id==='get'?b.totalCents:b.inserted,id==='get'?1600:1);
   result=b;
  }else if(id==='auth'){
   await call('demo/'+m,'POST');
   const [status]=await call('kitchen');
   assert.equal(status,{guest:401,user:403,staff:200}[m]);result=status;
  }else if(id==='index'){
   const [status,b]=await call('lookup/'+m);assert.equal(status,200);assert.equal(b.matched,1);result=b.plan;
  }else{
   for(const n of (['race','hot'].includes(id)?[2,4,8,12]:[4])){
    const [status,b]=await call('lab/'+id+'/'+m+'?users='+n,'POST');
    assert.equal(status,200,JSON.stringify(b));
    const expected={
      tx:{stock:m==='fail'?1:0,orders:m==='ok'?1:0},
      race:{stock:0,orders:m==='unsafe'?n:1},
      pool:m==='burst'?{workers:3,waiting:2,rejected:3,finished:5}:{workers:2,waiting:1,rejected:0,finished:3},
      cache:{dbReads:m==='evict'?2:1,shown:m==='evict'?900:800,dbPrice:m==='hit'?800:900},
      hot:{dbReads:m==='many'?n:1},
      lease:{owner:m==='unsafe'?'C':'B',thirdEntered:m==='unsafe'},
      mq:{delivered:m==='once'?1:2,notified:m==='unsafe'?2:1},
      outbox:{orders:m==='fail'?0:1,pending:m==='pending'?1:0,notices:m==='retry'?1:0}
    }[id];
    for(const key in expected)assert.equal(b[key],expected[key],id+'/'+m+' '+JSON.stringify(b));
    result=b;
   }
  }
  console.log('PASS',id,m,result);count++;
 }
}
console.log('Verified',count,'scenarios.');
