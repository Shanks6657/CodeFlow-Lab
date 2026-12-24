'use strict';

const frontSources={
 publishui:['pages/Publish.tsx · parseReward / submit（23、80 行）','api.ts · publish（135 行）','ErrandController.java · publish（76 行）','post','valid'],
 squareui:['pages/Square.tsx · load / filtered（32、45 行）','components/ErrandCard.tsx · ErrandCardView（5 行）','ErrandController.java · list（90 行）','get','dto'],
 detailui:['components/ErrandCard.tsx · 详情链接（11 行） → router.tsx · useHashRoute（4 行）','App.tsx（64 行） → pages/Detail.tsx · load（48 行）','ErrandController.java · detail（128 行）','get','layers'],
 fetchui:['api.ts · request / detail（69、133 行）','pages/Detail.tsx · setCard（54 行）','ErrandController.java · detail / toCard（128、233 行）','dto','jwt'],
 grabui:['components/ActionButtons.tsx · run / 按钮（59、107 行）','api.ts · grab（137 行） → grabRequests.ts · call（83 行）','ErrandController.java · grab（155 行） · ErrandActionResolver.java · resolve（36 行）','race','optimistic'],
 freshui:['ws.ts · subscribeWs / onmessage（13、35 行）','pages/Detail.tsx · requestVersion / 订阅 / 轮询（45、73、81 行）','RealtimePushService.java · errand.status（40 行）','future','mq']
};
function frontReferences(id){
 const ref=frontSources[id];
 if(!ref)return '';
 const [a,b,c,...links]=ref;
 return `<section class="toSource">
   <div><a href="#module/front">${icon('data',16)} 回到任务 123 联调</a>
   ${links.map(k=>`<a href="#${k}">${esc(lessons[lessonIds.indexOf(k)].name)} ${icon('right',14)}</a>`).join('')}</div>
   <details><summary>对照 Campus Dash 源码</summary>
   <p>上面是按真实流程缩写的教学片段。可在 campus-dash-frontend/src 下找前端文件，在 campus-dash-backend 下按类名找 Java 文件。</p>
   <ul><li>${esc(a)}</li><li>${esc(b)}</li><li>${esc(c)}</li></ul></details>
 </section>`;
}

// 文件版只用固定样例。本机版展示服务器发回来的字段，失败时不切换成样例。
function offlineDetail(viewer){
 const own=viewer==='7';
 return {code:'OK',message:'成功',data:{
   id:'123',title:'帮取快递',status:'PUBLISHED',type:'DELIVERY',rewardCents:'850',
   slotTotal:1,slotTaken:0,publisherId:'7',grabberId:'-1',round:0,
   role:own?'PUBLISHER':'VIEWER',availableActions:own?['CANCEL']:['GRAB']
 }};
}
function mountFrontLab(root){
 const localFile=location.protocol==='file:';
 const endpoint='/api/errands/123';
 root.innerHTML=`<div class="frontHead">
   <h2>同一份任务，为什么按钮不同？</h2>
   <div class="who" role="group" aria-label="切换任务查看者"><button data-viewer="42">同学 42</button><button data-viewer="7">发单人 7</button></div>
 </div>
 <div class="frontFlow">
  <div class="wireStep">
   <div class="wireTitle"><span>1</span>浏览器发请求 <small>${localFile?'离线样例':'本机联调'}</small></div>
   <code><b>GET</b> ${endpoint}</code>
   <code id="viewerHeader"></code>
   <button id="sendDetail">${icon('again',14)} ${localFile?'重看样例':'重新请求'}</button>
  </div>
  <div class="wireStep">
   <div class="wireTitle"><span>2</span>Java 返回数据 <small id="wireStatus"></small></div>
   <div id="responseFields"></div>
  </div>
  <div class="wireStep">
   <div class="wireTitle"><span>3</span>页面预览 <a href="#detailui">看代码 ${icon('right',13)}</a></div>
   <div id="cardPreview" aria-live="polite"></div>
  </div>
 </div>
 <div class="labHelp">
  <p>${localFile?'当前是离线样例。打开 <a href="http://127.0.0.1:18731/#module/front">本机实验室</a> 可在 Network 查看真正的 HTTP 请求。':'按 F12 打开 Network（网络），点“重新请求”，找到 123。对照 Headers 和 Response，再切换到发单人。'}</p>
  <details id="frontBasics"><summary>先认清前端技术栈 · 一个按钮涉及哪些文件？</summary>
   <dl class="frontBasics">
    <dt>HTML 和 CSS</dt><dd>HTML 描述标题、表单和按钮。浏览器把它们组织成一棵叫 DOM 的树。CSS 决定这些元素怎么排、在窄屏下怎么换行。比如样式错位先看 pages/taskPages.css。</dd>
    <dt>JavaScript 和 TypeScript</dt><dd>JavaScript 处理点击、发请求和读响应。TypeScript 加上类型约定，例如 api.ts 里的 ErrandCard 要求 id 是字符串。编译器可以帮你找错字段，线上返回值仍要核对。</dd>
    <dt>React 和 TSX</dt><dd>React 把界面拆成组件。Detail.tsx 保存任务卡片，把它传给 ActionButtons.tsx。TSX 允许在 TypeScript 里写类似 HTML 的标签。卡片变化时，React 会重新计算需要显示的按钮。</dd>
    <dt>Vite 和浏览器</dt><dd>Vite 启动开发服务器，处理 TSX，按 vite.config.ts 代理请求。浏览器用 fetch 请求详情，用 WebSocket 接收变化通知。生产部署需要另配转发规则。</dd>
   </dl>
  </details>
  <details id="responseDetail"><summary>查看响应与接口约定</summary>
   <div class="contract"><pre id="rawDetail"></pre><div>
   <h3>本页练习</h3><p>实验室用 X-Lab-Viewer 切换两份教学数据。只读任务 123，按钮是预览，不会发起抢单或退款。</p>
   <h3>Campus Dash 开发环境</h3><p>页面路径 #/detail/123 只用于前端导航。浏览器向 5173 端口请求 /api/errands/123，Vite 转发给 8080。项目通过 Authorization 携带 Bearer 令牌，后端按登录身份计算动作。X-Lab-Viewer 只在练习中使用。</p>
   <p>详情页同时请求时间线。本练习只看详情。Java 返回字符串金额，前端把分转成数字再显示元，任务 ID 始终保留为字符串。</p>
   <a href="#fetchui">跟进 request&lt;T&gt; ${icon('right',14)}</a></div></div>
  </details>
  <details id="reviewAI"><summary>Vibe Coding · 怎么验收 AI 写的按钮？</summary>
   <p>“在现有 React 详情页复用 ActionButtons，按后端 availableActions 显示操作。保持 ID 为字符串，金额按分换算，提交中禁用按钮。列出需要核对的接口字段和两种身份的验收步骤。”</p>
   <div class="aiDiff"><div><small>AI 初稿</small><code>card.status === 'PUBLISHED'</code></div>
   <div><small>检查抢单入口</small><code>card.availableActions.includes('GRAB')</code></div></div>
   <p id="auditVerdict" aria-live="polite"></p>
   <p>这里只检查抢单入口。原组件遍历所有可用动作，还会处理忙碌和结果待确认。合并前核对改动文件，测试两种身份、连续点击和窄屏，再运行项目的类型检查与构建。</p>
  </details>
 </div>`;
 const find=s=>root.querySelector(s);
 let viewer='42',version=0;
 const show=(raw,status)=>{
   const data=raw.data;
   if(raw.code!=='OK'||!data)throw Error(raw.message||'请检查响应的 code 和 data');
   const cents=Number(data.rewardCents),actions=data.availableActions;
   if(typeof data.id!=='string'||!Number.isSafeInteger(cents)||!Array.isArray(actions))throw Error('请核对 ID、金额与动作列表的字段类型');
   const text={GRAB:'抢单',CANCEL:'取消并退款'};
   find('#wireStatus').textContent=status+' · '+raw.code;
   find('#responseFields').innerHTML=[['status',data.status],['role',data.role],['rewardCents',JSON.stringify(data.rewardCents)],['availableActions',JSON.stringify(actions)]].map(([k,v])=>`<div><code>${k}</code><strong>${esc(v)}</strong></div>`).join('');
   find('#cardPreview').innerHTML=`<div><strong>${esc(data.title)}</strong><small>#${esc(data.id)}</small></div>
     <div><b>¥${(cents/100).toFixed(2)}</b>${actions.map(a=>`<span>${esc(text[a]||a)}</span>`).join('')}</div>`;
   const drafted=data.status==='PUBLISHED',allowed=actions.includes('GRAB');
   find('#auditVerdict').textContent=drafted===allowed
     ?'同学 42 能抢单，两种写法暂时都过关。保持这里展开，点上面的“发单人 7”再看。'
     :'发单人 7 看到的任务仍是 PUBLISHED。初稿会错误地显示“抢单”，响应里只有 CANCEL，页面应显示“取消并退款”。';
 };
 async function load(view){
   const current=++version;
   viewer=view;
   root.querySelectorAll('[data-viewer]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.viewer===view)));
   find('#viewerHeader').textContent='X-Lab-Viewer: '+view;
   for(const s of ['#responseFields','#wireStatus','#rawDetail','#auditVerdict'])find(s).textContent='';
   find('#cardPreview').textContent='正在读取任务…';
   root.setAttribute('aria-busy','true');
   try{
     let raw,status;
     if(localFile){raw=offlineDetail(view);status='样例'}
     else{
       const resp=await fetch(endpoint,{headers:{'X-Lab-Viewer':view},cache:'no-store'});
       if(current!==version||!root.isConnected)return;
       status='HTTP '+resp.status;
       find('#wireStatus').textContent=status;
       if(!resp.ok)throw Error(status+'，请在本机教学实验室打开本页。');
       raw=await resp.json();
     }
     if(current!==version||!root.isConnected)return;
     find('#rawDetail').textContent=JSON.stringify(raw,null,2);
     show(raw,status);
   }catch(err){
     if(current!==version||!root.isConnected)return;
     find('#cardPreview').textContent='读取失败。'+err.message;
     find('#responseFields').textContent='确认实验室已启动，再点“重新请求”。';
   }finally{
     if(current===version)root.setAttribute('aria-busy','false');
   }
 }
 root.querySelectorAll('[data-viewer]').forEach(b=>b.onclick=()=>load(b.dataset.viewer));
 find('#sendDetail').onclick=()=>load(viewer);
 load(viewer);
}
