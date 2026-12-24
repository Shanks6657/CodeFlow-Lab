// Campus Dash 的写操作。按用户实际触发事件的顺序播放，网络往返拆成多个可单步查看的时刻。
(() => {
  {
    const form = (text, state, cents = null) => [
      [text, state, '未发送', '尚未发布'],
      [text, cents, null],
      [['输入框', text + ' 元'], ['预览', cents === null ? '等待计算' : cents + ' 分']]
    ];
    const initial = form('15', '初次渲染', '1500');
    const changed = form('8.50', '收到新输入');
    const ready = form('8.50', '金额可提交', '850');
    const sending = [['8.50 元', '等待结果', '准备 JSON', '尚未发布'], ['8.50','850',null],
      [['title','帮取快递'],['type','DELIVERY'],['rewardCents','850'],['slotTotal','1']]];
    const received = [['8.50 元', '等待结果', 'POST 已发出', '读取请求体'], sending[1], sending[2]];
    const response = [['8.50 元', '等待结果', 'code = OK', 'PUBLISHED'], sending[1],
      [['code','OK'],['data.errandId','"123"'],['data.status','PUBLISHED']]];
    const returned = [['8.50 元', '拿到任务号', '已取出 data', 'PUBLISHED'], ['8.50','850','"123"'], response[2]];
    const shown = [['发布成功', '已更新页面', '请求结束', 'PUBLISHED'], returned[1],
      [['任务号','"123"'],['任务','帮取快递'],['悬赏','8.50 元']]];
    window.unit({
      module:'front', id:'publishui', name:'表单与发布', title:'输入 8.50 元，为什么请求里写 850？',
      summary:'在 Campus Dash 发布“帮取快递”。跟着输入框里的文字走一遍，看看 React 怎么记住金额、谁把元换成分，以及页面何时能显示发布成功。',
      file:'Publish.tsx', nodes:[['发布页面','screen'],['React 组件','code'],['api.ts','route'],['发布接口','server']],
      vars:[['reward','string','输入框中的文字'],['rewardCents','number | null','换算后的金额（分）'],['r.errandId','string','接口返回的任务号']],
      panel:['web','从表单到回执',['字段','当前值']],
      lines:[
        ['const [reward, setReward] = useState("15")','让组件记住输入','React 组件是生成界面的函数。useState 给它一份可保留的状态，方括号里依次是当前值和更新函数。','初次显示 15 元，后续渲染读取用户的新输入。引号表示这里保存文字，可以保留小数末尾的 0。',1,0,'初始值 "15"',...initial],
        ['const rewardCents = parseReward(reward)','从元换算成分','调用项目的 parseReward，根据当前输入算出一个值。每次组件重新渲染都会重新计算。','“8.50”拆成整数 8 和小数部分 50，算出 8 × 100 + 50 = 850。只写“8.5”也会把小数补齐到两位。',1,1,'8 × 100 + 50',...ready],
        ['async function submit(e: FormEvent) {','接收表单提交事件','async 声明异步函数。e 是本次表单事件，冒号后是 TypeScript 给它标出的类型。','第 10 行把这个函数交给表单。点击发布后 React 调用它，此时读到本次输入对应的 850 分。',0,1,'提交事件',...ready],
        ['  e.preventDefault()','留在当前页面','调用事件对象的方法，阻止浏览器按表单默认方式提交并导航。','接下来由 JavaScript 发送请求，页面可以保留表单状态并显示后端返回的结果。',1,0,'阻止默认提交',...ready],
        ['  if (rewardCents === null) return','拦住无效金额','三个等号做严格比较。遇到 null 就提前退出，后面的发布调用不会执行。','850 通过检查。原页面还会提示输入错误，检查标题与重复提交，本段只保留金额检查。',1,1,'850 通过',...ready],
        ['  const r = await api.publish({','等发布接口返回','先用下一行的字段组成对象，再调用 api.publish。await 让这个函数等结果，浏览器仍可处理其他事件。','api.ts 用 JSON.stringify 生成请求体，向 /api/errands 发 POST。封装检查响应，成功才把 data 交给 r。',2,1,'r.errandId = "123"',...returned],
        ['    title, type, rewardCents, slotTotal: 1 })','装入四个字段','对象里的 rewardCents 是 rewardCents: rewardCents 的简写。slotTotal: 1 明确给名额字段填数字 1。','标题“帮取快递”和类别 DELIVERY 已经选好。对照右表，传入的是数字 850，输入框里的文字“8.50”只用于展示。',1,2,'发布参数',...sending],
        ['  setPublished({ id: r.errandId, title, rewardCents })','用任务号显示回执','更新组件里保存发布结果的状态。id: r.errandId 把返回对象里的任务号放进页面使用的 id 字段。','React 再次渲染，成功页显示任务和 8.50 元。任务号保留为字符串 "123"，查看进度时用它拼出 #/detail/123。',1,0,'显示发布成功',...shown],
        ['}','结束提交函数','右花括号与第 3 行配对。下面是组件用来描述界面的 JSX。','函数结束后局部变量 r 离开作用域，成功页面仍可从组件状态中读到任务号。',1,1,'提交完成',shown[0],ready[1],shown[2]],
        ['return <form onSubmit={submit}>','把表单交给 React','TSX 允许在 TypeScript 里使用 JSX 标签描述界面。花括号里的 submit 是函数本身，等表单提交时再调用。','表单先显示出来。这里没有写 submit()，因此打开页面不会直接发布任务。',1,0,'绑定提交事件',...initial],
        ['  <input value={reward}','让输入框显示状态','value 是输入框显示的值，花括号表示从 JavaScript 里读取 reward。下一行继续填写这个标签。','组件把金额文字传给输入框，这样由 React 状态决定显示值的输入框叫受控输入框。',1,0,'显示 15 元',...initial],
        ['    onChange={e => setReward(e.target.value)} />','把用户输入写回状态','onChange 接收一个回调。输入变化时，e.target 指这个输入框，value 是其中的文字。','把原金额换成“8.50”。setReward 安排新一轮渲染，第 2 行随之重新算分。改输入本身不会发请求。',0,1,'输入 "8.50"',...changed],
        ['  <button>发布</button></form>','点击按钮提交表单','表单内的普通 button 默认会提交。两个结束标签分别关闭按钮和表单。','点一次发布，表单触发 onSubmit，把控制权交给第 3 行的 submit。',0,0,'点击发布',...ready]
      ],
      routes:{6:[[2,3,'POST /api/errands',...received],[3,2,'OK · 任务 123',...response],[2,1,'r.errandId = "123"']]},
      path:[1,10,11,12,2,13,3,4,5,7,6,8],
      concept:[
        ['先找事件入口','这个片段提炼自发布组件，省略了标题和类别控件、错误提示及防重复提交逻辑。读代码先找 onChange 和 onSubmit，就能分清输入与提交分别触发什么。'],
        ['联调看哪里','打开浏览器开发者工具的 Network，选择 POST /api/errands。Payload 里看 rewardCents 是否为数字 850。Response 里看 code 和 data.errandId，后端用 @RequestBody 接收整个对象。'],
        ['怎样验收 AI 改动','让 AI 改金额框的样式时，要求保留 parseReward 和现有请求字段。验收时比较 8.5 和 8.50，两者都应提交 850。再输入 8.501，应有提示且不发发布请求。']
      ],
      result:'输入时只更新页面。提交时把 850 分发到后端，收到任务号 "123" 后才显示发布回执。',
      qa:['如何证明前端提交的金额是对的？','我会先核对前后端约定的单位和类型，再用 Network 查看实际请求体。这里输入值是字符串，提交的是整数分。随后核对返回的任务号和详情金额，确认显示值也能还原到 8.50 元。'],
      terms:{
        reward:'页面用于显示和编辑金额的字符串，保留用户输入的格式。',
        setReward:'更新金额输入状态，让 React 用新值重新渲染。',rewardCents:'以分为单位的整数，转换失败时为 null。提交接口使用同名字段。',
        parseReward:['项目函数','检查金额格式，拆分整数和小数部分，换算成正的安全整数分。'],
        submit:'点击发布时执行的表单提交函数。',FormEvent:['React · 类型','表单事件的类型，供 TypeScript 检查方法和参数。'],
        e:'本次表单提交事件。','12.e':'本次输入变化事件，e.target.value 是输入框里的新文字。',
        preventDefault:'阻止表单默认的浏览器导航行为，后续显式请求仍可发送。',
        api:'项目在 api.ts 中集中提供的接口调用方法。',publish:'将任务对象作为 JSON 发给 POST /api/errands。',
        r:'api.publish 返回的 data 对象。',title:'已去掉首尾空格的标题“帮取快递”。',type:'这里是任务类别字段，值为 DELIVERY。',
        slotTotal:'允许同时接单的人数，目前固定为 1。',id:'发布结果在组件中的编号字段。',errandId:'后端返回的新任务编号，前端按字符串保留。',
        setPublished:'保存成功回执，组件据此显示发布结果。',form:'组织输入项与提交按钮的 HTML 表单。',
        onSubmit:'绑定表单的提交处理函数。',input:'用于填写金额的 HTML 输入框。',onChange:'输入变化时调用右侧函数。',
        '11.value':'从 React 状态读取显示文字。','12.value':'从输入事件的目标元素读取当前文字。',target:'这次事件发生在哪个元素上，这里是金额框。',
        button:'在这个表单里触发提交的按钮。','发布':'页面上显示的按钮文字。'
      }
    });
  }
  {
    // 演示中 R1 代表一次真实的 UUID。任务状态和单次抢单请求状态分开记录。
    const frame = (button, busy, client, request, status, action, result = null) => [
      [button, busy ? '操作中' : '空闲', client, status],
      [String(busy),'"123"','0',result],
      [['抢单请求',request],['任务状态',status],['页面动作',action]]
    ];
    const ready = frame('可抢单',false,'未发送','未发起','PUBLISHED','GRAB');
    const busy = frame('已禁用',true,'准备请求','未发起','PUBLISHED','GRAB');
    const saved = frame('已禁用',true,'已保存 R1','R1 待发送','PUBLISHED','GRAB');
    const sent = frame('已禁用',true,'等待结果','R1 处理中','PUBLISHED','GRAB');
    const locked = frame('已禁用',true,'收到回执','SUCCEEDED','LOCKED','GRAB');
    const success = frame('已禁用',true,'校验通过','SUCCEEDED','LOCKED','GRAB','SUCCEEDED');
    const reading = frame('已禁用',true,'重查详情','SUCCEEDED','LOCKED','GRAB','SUCCEEDED');
    const latest = frame('等待更新',true,'详情已返回','SUCCEEDED','LOCKED','GRAB','SUCCEEDED');
    const updated = frame('确认接单',true,'已刷新','SUCCEEDED','LOCKED','CONFIRM','SUCCEEDED');
    const done = frame('确认接单',false,'已刷新','SUCCEEDED','LOCKED','CONFIRM');
    window.unit({
      module:'front', id:'grabui', name:'抢单与防重复', title:'点下抢单，什么时候能显示确认接单？',
      summary:'同学 42 要抢别人发布的任务 123。观察两个状态先后变化，抢单请求先成功，页面再读最新任务，确认当前抢中者仍是自己。',
      file:'ActionButtons.tsx', nodes:[['操作按钮','screen'],['React 组件','code'],['请求客户端','route'],['任务服务','server']],
      vars:[['busy','boolean','界面是否忙碌'],['card.id','string','目标任务号'],['card.round','number','点击时的轮次'],['r.status','string','本次抢单的结果']],
      panel:['web','请求和任务',['观察项','当前值']],
      lines:[
        ['const [busy, setBusy] = useState(false)','记住按钮是否忙碌','这里用一个布尔值演示忙碌状态。原组件用动作名或 null 标记是哪一个按钮正在处理。','同学 42 打开任务 123。任务首次开放时 round 是 0，页面显示第 1 轮。任务状态是 PUBLISHED，按钮还可以点。',1,1,'busy = false',...ready],
        ['async function grab() {','接住这一次点击','定义一个异步事件处理函数。点击第 12 行绑定的按钮时，才会进入函数体。','这次点击对应任务号 "123" 和当前轮次 0。事件函数使用本次渲染拿到的卡片数据。',0,1,'点击抢单',...ready],
        ['  setBusy(true)','让按钮进入忙碌状态','更新 React 状态，下一次渲染时 disabled 会变为 true。','页面会禁用按钮。原组件还会立即将 lock.current 设为 true，挡住渲染更新之前的再次进入。',1,0,'禁用按钮',...busy],
        ['  try {','把操作放进保护范围','try 框住需要执行的操作。离开这段代码时，第 8 行的 finally 都会执行。','即使网络请求抛出异常，也要结束忙碌状态。原组件另外用 catch 展示错误和待查提示。',1,1,'准备调用',...busy],
        ['    const r = await api.grab(card.id, card.round)','用点击时的轮次抢单','把任务号和轮次传给 api.grab，等待客户端返回本次操作的结果。客户端会给这次操作分配请求号。','客户端先保存请求号 R1，再 POST /api/errands/123/grab。请求头 X-Request-Id 传 R1，请求体传 {"expectedRound":0}。R1 是示意简称。',2,1,'SUCCEEDED',...success],
        ['    if (r.status === "SUCCEEDED")','区分请求成功和任务状态','严格比较本次操作结果。这个 if 只控制下一条语句，这里只展示成功路径。','客户端已核验返回的请求号、HTTP 结果、grabbed 和生效轮次格式。SUCCEEDED 表示这次抢中过。页面还要读取当前进展。',1,1,'本次已抢中',...success],
        ['      await refresh()','重查任务再换按钮','refresh 调用 api.detail，并把最新卡片放回组件状态。React 随后重新计算界面。','新卡片状态 LOCKED，抢中者为 "42"，轮次与回执相同。后端给出的操作已变为 CONFIRM。完整组件会据此显示“确认接单”。',1,0,'CONFIRM',...updated],
        ['  } finally { setBusy(false) }','恢复页面可操作状态','finally 是收尾逻辑。恢复 busy 后，按钮是否出现仍由最新卡片的动作列表决定。','界面不再忙碌，原先的抢单入口已经消失。同学 42 可以确认接单，任务目前仍是 LOCKED。',1,0,'结束忙碌',...done],
        ['}','结束事件函数','右花括号关闭第 2 行的函数体。下方三行描述组件渲染按钮的条件。','操作结果已经通过刷新进入页面，局部变量 r 已在离开 try 时退出作用域。',1,1,'处理完成',...done],
        ['if (!card.availableActions.includes("GRAB")) return null','先确认能否展示抢单','includes 检查数组中有没有指定值，感叹号将结果取反。返回 null 会让这段界面不显示。','点击前，后端给同学 42 的动作中有 GRAB，所以继续渲染。刷新后只给 CONFIRM，本段抢单按钮会消失。',3,1,'允许 GRAB',...ready],
        ['return <button disabled={busy}','把状态连到按钮','JSX 属性 disabled 读取布尔值。true 让浏览器禁用按钮，false 恢复可用。','当前 busy 为 false。下一次渲染会再读取它，操作进行中用户无法再次点击这个按钮。',1,0,'允许点击',...ready],
        ['  onClick={grab}>抢单</button>','把函数交给点击事件','onClick 需要函数。花括号内只写 grab，等用户点击时 React 才调用它。','这里把“抢单”两个字放进按钮，点击后第 2 行开始执行。',0,0,'绑定点击',...ready]
      ],
      routes:{
        5:[[1,2,'保存 R1 · round 0',...saved],[2,3,'POST · 抢单',...sent],[3,2,'R1 · 抢中',...locked],[2,1,'SUCCEEDED']],
        7:[[1,2,'读取任务 123',...reading],[2,3,'GET 详情',...reading],[3,2,'LOCKED · 42',...latest],[2,1,'更新卡片',...latest],[1,0,'CONFIRM']]
      },
      path:[1,10,11,12,2,3,4,5,6,7,8],
      concept:[
        ['哪些是提炼的','这里只展示 GRAB 按钮和成功路径，card 代表当前显示的任务。实际组件遍历 availableActions 渲染多种按钮，也处理恢复查询、身份变化和错误。后端仍要校验身份、轮次与名额。'],
        ['幂等如何落地','同一操作重试多次，也只应生效一次。grabRequests.ts 先把请求号和轮次存进 sessionStorage。结果不确定时先按原号查询，必要时复用原号和轮次重发，后端据此识别同一请求。'],
        ['怎样验收 AI 改动','检查 AI 是否只改了按钮外观。用慢速网络连点，观察是否只产生一次逻辑抢单。收到 HTTP 202 代表处理中，应保留原请求号继续查。切换到发单人，自己的任务不应出现 GRAB。']
      ],
      result:'R1 的 SUCCEEDED 说明本次操作成功。最新详情还是 LOCKED，抢中者是 "42"，round 仍为 0，页面按 CONFIRM 显示下一步。',
      qa:['前端禁用按钮能保证不会重复抢单吗？','禁用按钮能减少重复点击，组件还用 ref 立即挡住重复调用。重试时要沿用原请求号和轮次，让后端识别同一次操作。不同用户争一个名额，还要由后端原子地裁决。'],
      terms:{
        busy:'这里简化为布尔值，true 表示正在处理。',setBusy:'安排一次更新，让界面随忙碌状态变化。',
        grab:'当前组件为按钮定义的点击函数。','5.grab':['接口方法','api.grab 把操作交给专用客户端，处理请求号、轮次、重试与结果确认。'],
        api:'项目接口集合。抢单逻辑还依赖 grabRequests.ts。',card:'本次渲染使用的任务卡片。',id:'任务号 "123"，它与单次操作的请求号不同。',round:'任务当前开放轮次，本例首次开放为 0。',r:'客户端返回的抢单结果对象。',status:'本次抢单的处理状态，任务本身的状态由详情接口给出。',
        refresh:'在原组件中重查任务详情并保存最新卡片。',availableActions:'由服务端根据任务状态和查看者身份给出的动作数组。',
        includes:'判断动作数组中是否包含 GRAB。',button:'页面上的原生按钮。',disabled:'为 true 时禁用按钮。',onClick:'用户点击按钮时调用绑定的函数。','抢单':'用户看到的按钮文字。'
      }
    });
  }
})();
