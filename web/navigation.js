'use strict';
const smallNav=matchMedia('(max-width: 1149px)');
const narrowDesk=matchMedia('(max-width: 1359px)');
const moduleLabels={web:'Java Web',db:'MySQL',redis:'Redis',concurrency:'Java 并发',mq:'消息队列',front:'前端联调'};
const navShapes={
 web:'M3 4h18v16H3zM3 9h18M7 6.5h.1m3 0h.1M8 13l-2 2 2 2m8-4 2 2-2 2',
 db:'M4 6C4 1 20 1 20 6S4 11 4 6ZM4 6v12c0 5 16 5 16 0V6M4 12c0 5 16 5 16 0',
 redis:'m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
 concurrency:'M9 3h6v5H9zM2 16h6v5H2zM16 16h6v5h-6zM12 8v4M5 16v-4h14v4',
 mq:'M3 5h18v14H3zM3 6l9 7 9-7',
 front:'M2 4h20v16H2zM2 9h20M5 6.5h.2m2.8 0h.2M8 9v11M12 13h6m-6 3h4',
 overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
 collapse:'M3 4h18v16H3zM9 4v16m7-11-3 3 3 3',
 expand:'M3 4h18v16H3zM9 4v16m4-11 3 3-3 3',
 caret:'m6 9 6 6 6-6',
 enter:'M6 18 18 6M8 6h10v10'
};
function navIcon(id,size=18){
 return `<svg class="navGlyph" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${navShapes[id]}"/></svg>`;
}
let sidePreference=null,openGroup=null,homeView='overview';
try{sidePreference=localStorage.getItem('reader-side')}catch{}
const compact=()=>!smallNav.matches&&(sidePreference===null?narrowDesk.matches:sidePreference==='rail');
const activeGroup=()=>lesson?catalog.find(g=>g.ids.includes(lesson.id))?.id:homeView;
function applySideLayout(){
 const mini=compact(),mobile=smallNav.matches;
 document.body.classList.toggle('compact',mini);
 const btn=el('closeNav');
 if(!btn)return;
 const label=mobile?'关闭目录':mini?'展开侧栏':'收起侧栏';
 btn.innerHTML=mobile?icon('close',21):navIcon(mini?'expand':'collapse',20);
 btn.setAttribute('aria-label',label);
 btn.title=label;
 btn.setAttribute('aria-expanded',String(!mini));
 el('menu').setAttribute('aria-controls','sidebar');
 el('menu').setAttribute('aria-expanded',String(document.body.classList.contains('menu')));
 el('sidebar').setAttribute('aria-label','课程导航');
}
function toggleMenu(open,restore=true){
 const visible=smallNav.matches&&open,active=document.body.classList.contains('menu');
 document.body.classList.toggle('menu',visible);
 el('shade').hidden=!visible;
 document.querySelector('main').inert=visible;
 el('menu')?.setAttribute('aria-expanded',String(visible));
 if(visible&&!active){el('closeNav').focus({preventScroll:true});revealCurrent()}
 if(active&&!visible&&restore)el('menu')?.focus({preventScroll:true});
}
function revealCurrent(){
 const nav=el('chapterNav');
 if(!nav||!nav.clientHeight||compact())return;
 let item=nav.querySelector('a[aria-current=page]');
 if(!item?.getClientRects().length)item=nav.querySelector('button[aria-expanded=true]');
 if(!item)return;
 const a=item.getBoundingClientRect(),b=nav.getBoundingClientRect();
 const top=item.matches('a')?b.top+item.closest('section').querySelector('button').offsetHeight:b.top;
 if(a.bottom>b.bottom||a.top<top)nav.scrollTop+=a.top-b.top-nav.clientHeight/2;
}
function redrawNavigation(){
 applySideLayout();
 filterNav();
 clearWord();
 if(lesson){drawPath();callDiagram(selected,displayLine,segment)}
 else mapLine(false);
 revealCurrent();
}
function changeSide(mini){
 if(smallNav.matches){toggleMenu(false);return}
 sidePreference=mini?'rail':'wide';
 try{localStorage.setItem('reader-side',sidePreference)}catch{}
 redrawNavigation();
}
function respondToWidth(){
 if(!el('chapterNav'))return;
 toggleMenu(false,false);redrawNavigation();
}
smallNav.addEventListener('change',respondToWidth);
narrowDesk.addEventListener('change',respondToWidth);
function focusFilter(){
 if(smallNav.matches)toggleMenu(true);
 if(compact())changeSide(false);
 el('courseFilter').focus();el('courseFilter').select();
}
function filterNav(){
 const input=el('courseFilter'),nav=el('chapterNav');
 if(!nav||!input)return;
 const query=compact()?'':input.value.trim().toLowerCase();
 const searching=!!query;
 let matches=0;
 for(const group of catalog){
   const section=el('nav-'+group.id),list=el('links-'+group.id);
   const btn=section.querySelector('button');
   const open=!compact()&&(searching||openGroup===group.id);
   const title=group.title;
   btn.setAttribute('aria-expanded',String(open));
   btn.setAttribute('aria-label',title);
   btn.title=compact()?title:'';
   let count=0;
   list.querySelectorAll('a').forEach(a=>{
     const l=lessons[Number(a.dataset.index)];
     const hit=!query||[l.name,l.title,l.summary,l.file,l.id,title,group.desc,...l.qa,...(followups[l.id]||[]),...(frontSources[l.id]||[]),...l.concept.flat(),...l.lines.map(line=>line[0])].join(' ').toLowerCase().includes(query);
     a.hidden=!hit;
     if(hit)count++;
   });
   list.hidden=!open;
   btn.querySelector('small').textContent=count;
   section.hidden=!count;
   btn.disabled=searching;
   matches+=count;
 }
 nav.classList.toggle('searching',searching);
 el('navTotal').textContent=searching?matches+' 个结果':lessons.length+' 节';
 el('navEmpty').hidden=matches!==0;
 el('navHeading').textContent=searching?'搜索结果':'课程目录';
}
function sidebar(){
 const active=activeGroup();
 openGroup=lesson?active:null;
 el('sidebar').innerHTML=`<div class="brand"><a href="#overview" aria-label="全栈图解首页"><i>${icon('code',22)}</i><div>全栈图解<small>JAVA LAB</small></div></a>
 <button id="closeNav" aria-controls="chapterNav"></button></div>
 <div class="searchBox">${navIcon('search',17)}<input type="search" id="courseFilter" placeholder="搜索课程、知识点" aria-label="搜索课程或关键词"><kbd>/</kbd></div>
 <button class="railSearch" title="搜索课程" aria-label="搜索课程">${navIcon('search',20)}</button>
 <div class="sideLinks">
 <a href="#overview" class="mapLink" aria-label="技术栈总览" title="技术栈总览" aria-current="${active==='overview'?'page':'false'}">${navIcon('overview')}<span>技术栈总览</span></a>
 <a href="#favorites" class="savedLink" aria-label="我的收藏" title="我的收藏" aria-current="${active==='favorites'?'page':'false'}">${icon('mark',18)}<span>我的收藏</span><small id="savedCount">${saved.size}</small></a></div>
 <div class="navTitle"><span id="navHeading">课程目录</span><small id="navTotal"></small></div>
 <nav id="chapterNav" aria-label="按模块选择课程">${catalog.map(g=>`
 <section id="nav-${g.id}" data-module="${g.id}" class="${active===g.id?'current':''}">
 <button class="groupBtn" aria-controls="links-${g.id}"><i>${navIcon(g.id,17)}</i><span>${g.title}</span><small></small>${navIcon('caret',14)}</button>
 <div class="chapterLinks" id="links-${g.id}" hidden>${g.ids.map(id=>{
   const i=lessonIds.indexOf(id);
   return `<a href="#${id}" data-index="${i}" aria-current="${position===i?'page':'false'}"><em>${pad(i+1)}</em><span>${esc(lessons[i].name)}</span><i class="navMark" ${saved.has(id)?'':'hidden'}>${icon('mark',13)}</i></a>`;
 }).join('')}</div></section>`).join('')}
 <p id="navEmpty" hidden>没有匹配的课程，试试其他关键词。</p></nav>
 <button class="help" aria-label="阅读方法与快捷键" title="阅读方法与快捷键">${icon('book',18)}<span>阅读方法与快捷键</span></button>`;
 applySideLayout();filterNav();
 el('closeNav').onclick=()=>changeSide(!compact());
 $('.railSearch').onclick=focusFilter;
 el('sidebar').onclick=e=>{if(e.target.closest('a'))toggleMenu(false)};
 $$('.groupBtn').forEach(b=>b.onclick=()=>{
    const group=b.parentElement.dataset.module;
    if(compact()){
      openGroup=group;el('courseFilter').value='';changeSide(false);
    }else{
      openGroup=openGroup===group?null:group;filterNav();
    }
    const nav=el('chapterNav');
    if(openGroup&&b.parentElement.offsetHeight>nav.clientHeight){
      nav.scrollTop+=b.getBoundingClientRect().top-nav.getBoundingClientRect().top;
    }else if(openGroup)b.parentElement.scrollIntoView({block:'nearest'});
 });
 el('courseFilter').oninput=()=>{filterNav();el('chapterNav').scrollTop=0;if(!el('courseFilter').value)revealCurrent()};
 el('courseFilter').onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'&&e.target.value){e.preventDefault();e.stopPropagation();e.target.value='';filterNav();revealCurrent()}
    if(e.key==='Enter'&&e.target.value.trim())$('#chapterNav section:not([hidden]) .chapterLinks:not([hidden]) a:not([hidden])')?.click();
 };
 $('.help').onclick=guide;
 revealCurrent();
}
function updateSideBookmark(id){
 el('savedCount').textContent=saved.size;
 const mark=$('#chapterNav a[href="#'+id+'"] .navMark');
 if(mark)mark.hidden=!saved.has(id);
}
function landingHeader(view){
 homeView=view;
 el('bar').innerHTML=`<button id="menu" aria-label="展开目录">${icon('menu',20)}</button>
 <div class="moduleTabs" role="navigation" aria-label="首页导航">
 ${[['overview','技术栈总览'],...Object.entries(moduleLabels)].map(([id,name])=>`<a data-module="${id}" href="#${id==='overview'?id:'module/'+id}" aria-current="${view===id?'page':'false'}">${navIcon(id,17)}<span>${name}</span></a>`).join('')}
 </div><span class="count">${catalog.length} 个模块 · ${lessons.length} 节</span><button class="info" aria-label="阅读说明">${icon('info',18)}</button>`;
 el('menu').onclick=()=>toggleMenu(true);$('.info').onclick=guide;
 sidebar();
}
function modulePage(view){
 position=-1;lesson=null;selected=-1;
 const group=catalog.find(g=>g.id===view);
 const ids=group?group.ids:lessonIds.filter(id=>saved.has(id));
 const title=group?.title||'我的收藏';
 document.title=title+' · Java 全栈图解';
 landingHeader(view);
 el('reader').innerHTML=`<div class="intro groupIntro"><h1>${title}<small>${ids.length} 节</small></h1><p>${group?.desc||'点课程页右上角的收藏按钮，就能在这里找到它。'}</p></div>
 ${view==='front'?'<section id="frontLab" aria-label="Campus Dash 联调练习"></section>':''}
 <section class="courseGrid" aria-label="${title}">${ids.map(id=>{
   const i=lessonIds.indexOf(id),l=lessons[i],g=catalog.find(x=>x.ids.includes(id));
   return `<a href="#${id}" data-module="${g.id}">
   <span class="courseNo">${navIcon(g.id)}${pad(i+1)}</span>
   <span class="tileCopy"><strong>${esc(l.name)}</strong><span>${esc(l.title)}</span></span>
   ${saved.has(id)?icon('mark',16):navIcon('enter',16)}</a>`;
 }).join('')}</section>
 ${ids.length?'':'<a class="emptySaved" href="#overview">回到技术栈总览 '+icon('right')+'</a>'}`;
 if(view==='front')mountFrontLab(el('frontLab'));
 window.scrollTo(0,0);
}
