import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const win={COURSE:[]};
const context=vm.createContext({window:win,console});
const files=[...fs.readFileSync('web/index.html','utf8').matchAll(/<script src="(.*?)"/g)].map(m=>m[1]);
for(const file of files){
 if(file==='inspect.js')break;
 vm.runInContext(fs.readFileSync('web/'+file,'utf8'),context,{filename:file});
}
const catalog=vm.runInContext('catalog',context);
const followups=vm.runInContext('followups',context);
const ids=catalog.flatMap(g=>g.ids);
assert.deepEqual([...ids].sort(),win.COURSE.map(l=>l.id).sort());
assert.equal(new Set(ids).size,ids.length);
for(const [id,qa] of Object.entries(followups))assert.ok(ids.includes(id)&&qa.length===2&&qa.every(Boolean),id);
let lines=0,words=0,frames=0;
let gaps={};
const nonempty=x=>typeof x==='string'&&!!x.trim();
for(const l of win.COURSE){
 const def=win.SNAPSHOTS[l.id];
 assert.ok([l.id,l.name,l.title,l.summary,l.result,l.file,...l.qa,...l.concept.flat()].every(nonempty),l.id);
 assert.equal(l.nodes.length,4,l.id);
 assert.equal(l.qa.length,2,l.id);
 assert.equal(new Set(l.path).size,l.path.length,l.id);
 assert.ok(l.path.length&&l.path.every(n=>l.lines[n-1]),l.id);
 const checkPath=([a,b,t,s],label)=>{
   assert.ok(l.nodes[a]&&l.nodes[b]&&nonempty(t)&&s.length===4&&s.every(nonempty),label);
 };
 l.lines.forEach((row,i)=>{
   const n=i+1,label=l.id+' / '+n;
   lines++;
   const tokens=win.lexLine(l.id,n,row[0]);
   assert.equal(tokens.map(t=>t.s).join(''),row[0],label);
   for(const token of tokens.filter(t=>t.s.trim())){
    assert.ok([token.kind,token.tag,token.tip].every(nonempty),label+' '+token.s);
    if(/\.tsx?$/.test(l.file))assert.doesNotMatch(token.tag,/^Java\b/,label+' '+token.s);
    if(token.tag==='本行用法')(gaps[l.id]??=new Set()).add(token.s);
    words++;
   }
   assert.ok(row.slice(0,4).every(nonempty),label);
   checkPath(row.slice(4),label);
   const hops=win.ROUTES[l.id]?.[n]||[row.slice(4)];
   for(const [j,[a,b,payload,state=row[7]]] of hops.entries()){
     const k=j===hops.length-1?n:n+'.'+(j+1);
     checkPath([a,b,payload,state],label+' hop '+j);
     const [values,table]=def.frames[k];
     assert.ok(values.every(v=>v===null||nonempty(v))&&values.length===def.vars.length,label+' vars '+values.join(','));
     assert.ok(table.every(r=>r.length===def.panel[2].length&&r.every(nonempty)),label+' panel '+JSON.stringify(table));
     frames++;
   }
 });
}
console.log({lessons:ids.length,lines,words,frames,followups:Object.keys(followups).length},catalog.map(g=>g.title+' '+g.ids.length));
assert.deepEqual(gaps,{});
const end=id=>{
 const lesson=win.COURSE.find(l=>l.id===id);
 return structuredClone(win.SNAPSHOTS[id].frames[lesson.path.at(-1)]);
};
assert.deepEqual(end('publishui')[0],['8.50','850','"123"']);
assert.deepEqual(end('squareui')[0],['123、124','快递','123']);
assert.equal(end('detailui')[1].at(-1)[1],'帮取快递');
assert.equal(end('fetchui')[0].at(-1),'"123"');
assert.equal(end('grabui')[1].at(-1)[1],'CONFIRM');
assert.deepEqual(end('freshui')[1],[['1','已忽略'],['2','已采用']]);

// 核对流程图定义，不需要启动浏览器。
for(const file of ['task-flows.js','stack.js']){
 vm.runInContext(fs.readFileSync('web/'+file,'utf8'),context,{filename:file});
}
const {stackFlows,stackNodes,flowKinds,stackRows}=vm.runInContext('({stackFlows,stackNodes,flowKinds,stackRows})',context);
assert.deepEqual(stackRows.flatMap(([,row])=>row).sort().join(),Object.keys(stackNodes).sort().join());
for(const [id,node] of Object.entries(stackNodes)){
 assert.ok(node.length===8&&node.every(nonempty),id);
 for(const link of node[5].split(' '))assert.ok(ids.includes(link),id+' → '+link);
}
for(const [id,flow] of Object.entries(stackFlows)){
 const route=flow.steps.map(s=>s[0].split(' '));
 assert.ok(route[0][0]==='ui'&&route.flat().includes('react')&&route.flat().includes('api'),id);
 assert.ok(route.flat().includes('ctrl')&&route.flat().includes('db'),id);
 if(id!=='meal')assert.equal(route.at(-1).at(-1),'ui',id);
 flow.steps.forEach((s,i)=>{
   assert.ok(s.length===7&&s.every(nonempty)&&Object.hasOwn(flowKinds,s[1]),id+' step '+i);
   assert.ok(route[i].every(name=>Object.hasOwn(stackNodes,name)),s[0]);
 });
}
console.log('Flows',Object.fromEntries(Object.entries(stackFlows).map(([id,f])=>[id,f.steps.length])));
