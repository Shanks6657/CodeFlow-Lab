// 同一张任务卡，先看 HTTP 响应如何交给页面，再看两次读取交错完成时怎样取舍。
(() => {
  const frame = (nodes, values, rows = []) => [nodes, values, rows];
  {
    const path = '/api/errands/123';
    const response = [['HTTP','200'],['code','OK'],['id','"123"'],['rewardCents','"850"']];
    const decoded = [...response.slice(0,3),['rewardCents','850 分']];
    const enter = frame(['查看任务 123','收到路径','待发送','等待请求'],[path,null,null,null]);
    const ready = frame(['等待卡片','已加请求头','待发送','等待请求'],[path,null,null,null],[['身份','Bearer …']]);
    const sent = frame(['等待卡片','等待响应','GET 已发送','查询 123'],[path,null,null,null],[['方法','GET'],['身份','Bearer …']]);
    const received = frame(['等待卡片','等待响应','HTTP 200','返回卡片'],[path,null,null,null],[['HTTP','200']]);
    const headers = frame(['等待卡片','拿到响应头','HTTP 200','返回卡片'],[path,'200',null,null],[['HTTP','200']]);
    const body = frame(['等待卡片','收到文本','正文已读','已响应'],[path,'200',null,null],response);
    const parsed = frame(['等待卡片','解析成功','正文已读','已响应'],[path,'200','OK',null],decoded);
    const checked = frame(['等待卡片','业务成功','正文已读','已响应'],[path,'200','OK',null],decoded);
    const data = frame(['收到卡片','返回 data','已完成','已响应'],[null,null,null,null],decoded);
    const shown = frame(['拿到帮取快递','调用完成','已完成','已响应'],[null,null,null,'"123"'],decoded);
    window.unit({
      module:'front', id:'fetchui', name:'请求封装与响应', title:'响应有三个字段，页面为什么只拿到卡片？',
      summary:'用户 42 打开任务 123。浏览器收到 code、message 和 data，api.ts 先检查 HTTP 状态和业务码，再把 data 交给详情页。这里沿着一次已登录的 GET 请求看。',
      file:'api.ts', nodes:[['详情页','screen'],['request','code'],['浏览器','route'],['后端','server']],
      vars:[['path','string','请求路径'],['resp.status','number','HTTP 状态'],['result.code','string','业务码'],['card.id','string','调用者拿到的编号']],
      panel:['web','响应字段摘选',['字段','当前值']],
      lines:[
        ['async function request<T>(path: string) {','接住详情路径','async 函数返回 Promise，可把它理解成将来会给出结果或失败原因的对象。T 代表成功时 data 的类型。','从末行的调用开始读。这次 T 是 ErrandCard，path 收到 /api/errands/123。原项目由 api.detail("123") 发起这次调用。',0,1,'任务 123',...enter],
        ['  const headers = { Authorization: "Bearer " + token };','准备身份信息','花括号创建一个对象。Authorization 是请求头名称，值由 Bearer、一个空格和登录令牌拼成。','当前身份是用户 42。后端根据令牌识别查看者，决定卡片上有哪些可用操作。这里用省略号遮住令牌。',1,1,'Bearer …',...ready],
        ['  const resp = await fetch(path, { headers });','发送 GET，等到响应头','fetch 是浏览器发 HTTP 请求的函数。省略 method 时默认 GET。await 暂停这次函数执行，页面仍能响应点击。','请求到达详情接口。拿到响应头时可以读到状态码，读取正文还需要第 5 行。',2,1,'HTTP 200',...headers],
        ['  if (!resp.ok) throw new Error("HTTP");','先检查 HTTP','resp.ok 表示状态码在 200 到 299 之间。前面的 ! 取反，条件成立时抛出异常，后续正常流程中断。','这里是 200，继续读取正文。真实封装对 401 另作处理，并防止旧身份的响应把新身份登出。',1,1,'通过 HTTP 检查',...headers],
        ['  const text = await resp.text();','把正文读成文本','resp.text() 异步读取响应体，完成后 text 是一整段字符串。右侧摘出其中几个字段，方便对照。','后端把 long 写成带引号的字符串。因此正文里编号是 "123"，悬赏也是 "850"。',2,1,'JSON 文本',...body],
        ['  const result: ApiResult<T> = JSON.parse(text, revive);','把文本解析为对象','JSON.parse 生成对象，第二个参数是解析时处理字段的函数。这里把源码的匿名函数简称为 revive。ApiResult<T> 标明预期结构。','金额字段转成数字并检查安全整数，rewardCents 得到 850。编号仍是字符串 "123"，避免大编号在转数字时丢失精度。',1,1,'金额转为 850',...parsed],
        ['  if (result.code !== "OK") {','再检查业务码','!== 表示严格不等。只要值或类型不同，就进入花括号。这里比较 JSON 里的 code，和第 4 行的 HTTP 状态分开判断。','本次 code 为 OK，跳过抛错分支。若后端返回 ERRAND_NOT_FOUND，页面就不能把空的 data 当成卡片。',1,1,'code = OK',...checked],
        ['    throw new BizError(result.code, result.message);','保留业务失败原因','BizError 是项目定义的异常，保存业务码和提示文字。throw 会让本次异步调用以失败结束。','本次跳过此行。发生业务失败时，上层可以根据稳定的 code 分支，message 供界面提示。',1,1,'跳过抛错',...checked],
        ['  }','结束判断','右花括号与第 7 行的左花括号配对。','成功路径继续到 return，失败路径已在上一行中断。',1,1,'继续',...checked],
        ['  return result.data;','取出任务对象','return 指定这个异步函数成功时交给调用者的值。这里只取响应对象的 data 属性。','请求封装完成。末行的 await 接下来得到任务卡片，卡片上直接有 id、title 和 rewardCents。',1,0,'返回 data',...data],
        ['}','结束请求函数','这个右花括号结束 request 的定义。','函数内部的 path、resp 和 result 退出作用域。调用者仍可以拿到返回的任务对象。',1,1,'函数结束',...data],
        ['const card = await request<ErrandCard>("/api/errands/123");','调用者接住结果','这一行合并了详情页的调用与 api.detail 的转发。运行时先调用第 1 行，等第 10 行返回后才完成赋值。','此时 card.title 是“帮取快递”，card.id 是 "123"。再读 card.data 会多取一层，页面还要用 setCard 更新显示。',0,0,'card.id = "123"',...shown]
      ],
      routes:{3:[[1,2,'交给 fetch',...ready],[2,3,'GET /api/errands/123',...sent],[3,2,'返回响应头',...received],[2,1,'HTTP 200']]},
      path:[1,2,3,4,5,6,7,10,12],
      concept:[
        ['封装省了什么','本例提取已登录的 GET 分支，省略通用请求体、401 分支和金额转换函数的实现。项目发送前会记下本次令牌。若收到 401，先检查令牌是否仍相同，避免把新会话退出。'],
        ['类型能保证什么','ApiResult<ErrandCard> 让编辑器知道 data 应有哪些属性。外部 JSON 仍要按实际字段检查，类型标注不会替你把金额字符串转为数字。'],
        ['验收 AI 写的接口','在浏览器 Network 里筛选 errands/123。核对 GET、授权头是否存在、状态码和 Response 中的 code。再核对页面标题与 data.title、8.50 元与 "850" 是否相符。分享截图前遮住令牌。']
      ],
      result:'浏览器收到完整响应，request 检查两层结果并转换金额。详情页得到可直接使用的 card，编号仍是字符串。',
      qa:['HTTP 200 就能直接显示任务吗？','还要读响应体、检查业务码和页面所需的字段。这里 request 只在业务码为 OK 时返回 data。联调时我会对照 Network 的响应和调用处拿到的对象，检查是否重复取了 data。'],
      terms:{
        request:['项目函数','api.ts 的统一 HTTP 封装。本例保留登录后查询详情的路径。'],
        T:['TypeScript · 类型参数','调用者用 ErrandCard 填入 T，描述 data 的预期类型。'],
        headers:'请求头对象。第 3 行的 { headers } 相当于 { headers: headers }。',
        Authorization:['HTTP · 请求头','携带本次请求的身份信息。这里使用 Bearer 令牌。'],
        token:'项目保存的当前登录令牌，属于敏感信息。',
        path:'路径参数，当前值为 /api/errands/123。它和浏览器地址里的 #/detail/123 用途不同。',
        fetch:['浏览器 · HTTP','发送请求并返回 Promise。收到 404 等状态时仍可以拿到响应，需自行检查状态。'],
        resp:'浏览器返回的 Response，包含 HTTP 状态、响应头和可读取的正文。',
        ok:['Response · 属性','布尔值，HTTP 状态为 200 至 299 时为 true。'],
        Error:['JavaScript · 异常','为精简展示，这里用 Error 表示 HTTP 失败。项目使用带错误码的 BizError。'],
        '5.text':['Response · 查看本行','左边的 text 是接收正文的变量，右边 resp.text() 是把响应体读成字符串的方法。'],
        text:'响应正文的原始字符串，下一步从中解析出 code、message 和 data。',
        ApiResult:['项目类型','包含 code、message 和 data 三个字段。类型参数标注其中 data 的预期结构。'],
        JSON:['JavaScript · 内置对象','提供 JSON 文本和 JavaScript 值之间的转换工具。'],
        parse:['JSON · 解析','将 JSON 字符串变为 JavaScript 值，并允许在解析时处理每个字段。'],
        revive:['示例简写','源码将这个回调直接写在 JSON.parse 里。只对指定金额字段转数字并检查安全范围，其他值原样返回。'],
        result:'完整响应对象，本次业务码是 OK，data 里是任务 123。',
        code:'后端的业务码。本例 OK 表示成功。',
        BizError:['项目异常','把业务码和提示文字保存在同一个异常里，方便页面处理。'],
        message:'响应里的提示文字，文案可以调整，业务判断看 code。',
        data:'完整响应里承载实际业务结果的字段。本次是任务卡片。',
        ErrandCard:['项目类型','api.ts 中的任务卡片接口。id 为字符串，rewardCents 为数字。'],
        card:'请求成功后调用者拿到的任务对象，已经去掉外层包装。'
      }
    });
  }
  {
    const idle = frame(['等待变化','等待加载','等待请求','正在打开'],['0',null,null],[]);
    const first = frame(['等待变化','第 1 次加载','已读待抢单','正在打开'],['1','1',null],[['1','响应在途']]);
    const waiting = frame(['已订阅','第 1 次在等','已读待抢单','正在打开'],['1',null,null],[['1','响应在途']]);
    const event = frame(['任务状态变化','检查事件','已有人抢中','正在打开'],['1',null,null],[['1','响应在途']]);
    const match = frame(['任务 123','准备重查','已有人抢中','正在打开'],['1',null,null],[['1','响应在途']]);
    const second = frame(['已通知','第 2 次加载','等待重查','正在打开'],['2','2',null],[['1','响应在途'],['2','准备发送']]);
    const sent = frame(['已通知','第 2 次在等','重查 123','正在打开'],['2','2',null],[['1','响应在途'],['2','查询中']]);
    const newer = frame(['已通知','先收到第 2 份','已有人抢中','正在打开'],['2','2','LOCKED'],[['1','响应在途'],['2','LOCKED']]);
    const shown = frame(['已通知','2 等于 2','已有人抢中','等待确认'],['2','2','LOCKED'],[['1','响应在途'],['2','已采用']]);
    const older = frame(['已通知','后收到第 1 份','已有人抢中','等待确认'],['2','1','PUBLISHED'],[['1','PUBLISHED'],['2','已采用']]);
    const keep = frame(['仍在订阅','1 小于 2','已有人抢中','等待确认'],['2','1','PUBLISHED'],[['1','已忽略'],['2','已采用']]);
    const clean = frame(['已取消订阅','旧请求失效','状态不变','离开详情'],['3',null,null],[['1','已忽略'],['2','已采用']]);
    window.unit({
      module:'front', id:'freshui', name:'推送与异步竞态', title:'先发的请求最后回来，页面会变回待抢单吗？',
      summary:'用户 42 在两个窗口查看同一个任务。这个窗口刚发出查询，另一个窗口就抢中了任务 123。WebSocket 推送触发第二次查询，恰好第二份结果先到。',
      file:'Detail.tsx', nodes:[['WebSocket','bell'],['加载函数','code'],['详情接口','server'],['任务页面','screen']],
      vars:[['latest.current','number','最后发出的序号'],['n','number','本次调用的序号'],['next.status','string','本次拿到的状态']],
      panel:['web','两次详情查询',['序号','收到或处理']],
      lines:[
        ['const latest = useRef(0);','记住最新序号','useRef 返回一个跨渲染保留的对象。改它的 current 属性不会自动刷新画面。','这里把源码中的 requestVersion 简写成 latest。初始为 0，两个加载过程都能看到同一个计数器。',3,1,'序号 0',...idle],
        ['useEffect(() => {','页面显示后开始同步','React 在页面提交后执行这里的函数。最后一行的依赖数组告诉 React，任务编号变化后需要重新执行。','当前详情的 errandId 为字符串 "123"。这一轮先定义加载方法，再发出首次查询并订阅消息。',3,1,'进入任务 123',...idle],
        ['  async function load() {','定义可重复调用的加载函数','每次调用 async 函数都有自己的局部变量。函数体要等调用时才执行。','首次打开和收到推送都会调用 load。这里把源码的加载逻辑移进 effect，保留详情请求的成功路径。',1,1,'定义 load',...idle],
        ['    const n = ++latest.current;','给本次查询编号','前置 ++ 先把共享序号加一，再把新值赋给局部常量 n。','首次发出时 n 为 1。这次因推送重查，n 为 2。第一个调用自己的 n 仍然是 1。',1,1,'新序号 2',...second],
        ['    const next = await api.detail(errandId);','第二份详情先回来','await 只暂停当前这次 load。另一份请求可以同时在路上，先发出去的也可能后收到。','第二次查到 LOCKED，说明已有同学抢中，正等待确认。第一次查询读到的是更早的 PUBLISHED，响应还在路上。',2,1,'第 2 份 LOCKED',...newer],
        ['    if (n === latest.current) setCard(next);','只让最新请求更新页面','每次拿到详情都比较自己的 n 和此刻的共享序号。只有两者相等才调用 setCard，安排 React 重新渲染。','先比较 2 和 2，页面变成等待确认。接着第 1 份旧结果到达，1 和 2 不相等，跳过更新，画面保持不变。',1,1,'忽略第 1 份',...keep],
        ['  }','一次加载结束','结束 load 的函数体。每次调用结束后，它自己的 n 和 next 就退出作用域。','最新序号仍保存在 ref 里，下一次加载会接着累加。',1,1,'完成比较',...frame(keep[0],['2',null,null],keep[2])],
        ['  void load();','先发出第 1 次查询','void 表示这里忽略返回的 Promise，继续执行下一行。调用会先执行到 load 中等待接口的地方。','第一次发出时记下 1。服务器读到 PUBLISHED，响应被延迟。页面可以先注册事件监听，真实项目还会处理请求失败。',1,2,'第 1 次查询',...first],
        ['  const off = subscribeWs(e => {','登记一个消息处理函数','subscribeWs 把函数登记到 ws.ts 的监听集合，返回一个取消订阅的函数 off。收到消息时才会执行花括号里的代码。','旧查询尚未完成。用户 42 在另一个窗口抢中，此时已连接的当前窗口也收到任务状态消息。',1,0,'订阅消息',...waiting],
        ['    if (e.type !== "errand.status") return;','只看任务状态消息','回调接到的事件有类型和内容。类型不符合就提前结束本次回调。','收到的类型为 errand.status，继续核对编号。信用分变化等事件无需刷新这张卡片。',0,1,'errand.status',...event],
        ['    if (String(e.payload.errandId) === errandId) void load();','对上编号才重新查询','把消息中的任务编号转成字符串，再和当前页面的编号严格比较。相同时再次调用 load。','消息里和页面上都是 "123"。下一步回到第 4 行分配序号。推送只提示变化，完整卡片和按钮仍从详情接口取得。',0,1,'匹配 123',...match],
        ['  });','结束注册代码','右花括号结束事件回调，右括号结束 subscribeWs 调用。','off 在订阅时就能拿到，无需等到第一条消息。',1,1,'保存 off',...waiting],
        ['  return () => { off(); ++latest.current; };','离开时让旧结果失效','返回的是清理函数。离开页面或依赖变化后，React 会在旧 effect 清理时调用它。','假设此时离开，off 移除这个监听，序号从 2 变成 3。即使仍有先前请求在路上，它也无法通过第 6 行的比较。',3,1,'离开时清理',...clean],
        ['}, [errandId]);','指定同步对象','当前写法把 load 放在 effect 内部，因此这里只依赖 errandId。原项目还依赖通过 useCallback 保存的 load。','从 123 切换到别的任务时，先清理旧订阅，再为新编号查询和订阅。',3,1,'依赖任务编号',...idle]
      ],
      routes:{
        5:[[1,2,'第 2 次查询',...sent],[2,1,'第 2 份 LOCKED']],
        6:[[1,3,'2 = 2，采用',...shown],[2,1,'第 1 份 PUBLISHED',...older],[1,1,'1 ≠ 2，忽略']]
      },
      path:[1,2,3,8,9,10,11,4,5,6],
      concept:[
        ['两条通道','WebSocket 保持连接，服务端能主动通知发单人和抢中者。HTTP 查询返回当前用户的完整卡片。对未结束的任务，详情页还每 10 秒重查一次，补上错过的通知。'],
        ['序号保护哪一步','序号控制谁能更新页面，无法取消已发出的请求，也不代表数据库版本。源码用 Promise.allSettled 等详情和时间线都结束后再比序号，本例只画详情。'],
        ['验收 AI 写的刷新逻辑','用两个可控的模拟请求，先返回第 2 份 LOCKED，再返回第 1 份 PUBLISHED。验收页面仍为等待确认。再切换任务，旧消息不应触发新页面重查。']
      ],
      result:'第 2 次请求先把页面更新为等待确认。第 1 次的待抢单结果虽然到达，却没能覆盖页面。',
      qa:['WebSocket 能推送状态，为什么还要查详情？','推送只带编号、状态和轮次。详情还包含当前查看者的角色和可用按钮。我会核对任务编号后拉取详情，用请求序号挡住晚到的旧结果，并在离开时取消订阅。'],
      terms:{
        latest:'两个请求共享的 ref 对象，源码叫 requestVersion。它记录最近一次加载或清理得到的序号。',
        current:['React · ref 属性','存放当前序号。写入后其他回调立刻能读到新值，画面不会因此自动重绘。'],
        load:'详情加载函数。每次调用各自保存序号，只有最新一次能更新卡片。',
        n:'一次函数调用的本地序号。第一次一直是 1，第二次一直是 2。',
        next:'这次 HTTP 查询得到的任务卡片。收到时仍要核对序号。',
        api:'api.ts 导出的项目接口集合。',
        detail:'根据字符串任务编号读取一张有角色与可用动作的卡片。',
        errandId:'当前详情页任务编号 "123"。回调中的 e.payload.errandId 则来自推送消息。',
        setCard:['React · 状态更新','把通过比较的新卡片交给 React，触发详情界面更新。'],
        off:'subscribeWs 返回的取消订阅函数。它只移除当前监听，不会关闭整条连接。',
        subscribeWs:['项目函数','ws.ts 中的订阅接口。接收回调，返回移除该回调的函数。'],
        e:'ws.ts 解析后的业务事件，包含 type 和 payload。',
        type:'事件类型，当前关注 errand.status。',
        payload:'消息的业务内容，包含任务编号、状态和轮次。',
        String:['JavaScript · 字符串转换','这里把消息编号统一为字符串再比较。源码推送的任务编号本来就是字符串。']
      }
    });
  }
})();
