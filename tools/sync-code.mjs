import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
const base=new URL('../src/main/java/study/',import.meta.url);
const code={};
for(const file of readdirSync(base).filter(x=>x.endsWith('.java'))){
  const lines=readFileSync(new URL(file,base),'utf8').split(/\r?\n/);
  lines.forEach((line,i)=>{
    const key=line.match(/\/\/ demo:(\w+)/)?.[1];
    if(!key)return;
    const end=lines.findIndex((s,j)=>j>i&&s.trim()==='// end');
    if(end<0||code[key])throw Error('Missing end or duplicate: '+key);
    const block=lines.slice(i+1,end);
    const skip=Math.min(...block.filter(l=>l.trim()).map(l=>l.search(/\S/)));
    code[key]={file,line:i+2,lines:block.map(s=>s.slice(skip))};
  });
}
writeFileSync(new URL('./legacy/sources.js',import.meta.url),'window.SOURCES = '+JSON.stringify(code,null,2)+';\n');
