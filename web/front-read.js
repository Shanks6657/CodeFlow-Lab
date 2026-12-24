// 两段 TSX 只保留从广场筛选到打开一份任务的主路径。表格与节点使用同一帧。
(() => {
  const cardType = ['TypeScript · 类型别名','这里将项目的 ErrandCard 简写成 Card。它描述单张任务卡片，包含字符串 id、标题 title 和以分为单位的 rewardCents 等字段。'];
  const api = ['项目 · 接口封装','src/api.ts 导出的对象。页面调用它的方法，统一的 request 函数负责发送请求、检查响应、取出 data。'];
  {
    const blank = ['[]','""','[]'];
    const loaded = ['123、124','""','123、124'];
    const matches = ['123、124','快递','123'];
    const all = [['123','帮取快递','显示'],['124','带杯豆浆','显示']];
    const one = [['123','帮取快递','显示'],['124','带杯豆浆','隐藏']];
    const initial = [['初次渲染','未发请求','空数组','准备中'],['[]',null,null],[]];
    const ready = [['准备加载','未发请求','关键词为空','等待数据'],blank,[]];
    const waiting = [['等待结果','查询校园 1','空数组','正在加载'],blank,[]];
    const received = [['拿到 2 条','已返回','等待更新','正在加载'],blank,[]];
    const stored = [['重新渲染','已返回','保留 2 条','显示 2 条'],loaded,all];
    const typed = [['准备重算','无新请求','输入快递','上次 2 条'],['123、124','快递',null],all];
    const chosen = [['匹配 1 条','无新请求','保留 2 条','等待更新'],matches,all];
    const shown = [['生成卡片','无新请求','保留 2 条','显示 123'],matches,one];
    window.unit({
      module:'front',id:'squareui',name:'广场与本地搜索',title:'输入“快递”，为什么没有新的请求？',
      summary:'广场先从校园 1 取回两份任务。输入“快递”后，浏览器用已拿到的数据筛出“帮取快递”。观察右侧的原列表和筛选结果，看看哪一个发生了变化。',
      file:'Square.tsx',nodes:[['广场组件','code'],['列表接口','server'],['React 状态','layers'],['页面','screen']],
      vars:[['cards','Card[]','接口返回的任务编号'],['query','string','搜索框中的文字'],['filtered','Card[]','匹配的任务编号']],
      panel:['web','广场列表',['编号','标题','页面']],
      lines:[
        ['const [cards, setCards] = useState<Card[]>([]);','给任务列表留一个位置','useState 让 React 在多次渲染之间记住数据。左边依次取出当前值和更新函数，Card[] 表示一组卡片，右边的 [] 是初始值。','第一次打开广场，接口还没有返回。cards 是空数组，右侧以后只显示卡片的编号，方便对照。',0,2,'初始列表 []',...initial],
        ['const [query, setQuery] = useState("");','记住搜索文字','空字符串表示尚未输入内容。调用 setQuery 后，React 会用新的 query 再执行一次组件函数。','任务数据和搜索词分别保存。清空搜索框时仍然可以用原来的两张卡片。',0,2,'关键词为空',...ready],
        ['const load = useCallback(async () => {','把加载动作交给 load','async 标记异步函数。useCallback 让 React 在依赖没有变化时复用这个函数，定义它时不会立即执行里面的请求。','页面稍后会调用 load。自动播放先跳到第 6 行看是谁触发它，再回到第 4 行。',0,0,'准备 load',...ready],
        ['  setCards(await api.list(1));','请求两张卡片，再交给 React','先执行括号里的 api.list(1)。await 暂停这次函数调用，结果到达后才调用 setCards。更新会触发下一次渲染。','浏览器发出 GET /api/errands?campusId=1。响应中的 data 是数组，包含 123 和 124。图中最后一步合并展示了更新和空关键词下的渲染结果。',0,2,'setCards(两条)',...stored],
        ['}, []);','固定加载函数的依赖','这里的 [] 是 useCallback 的依赖列表。这个简例只使用模块里的 api 和稳定的状态更新函数，没有读取搜索词。','输入“快递”会使组件重新渲染。load 的引用可以继续复用，依赖它的加载逻辑不会因关键词变化而重跑。',0,0,'复用加载函数',...ready],
        ['useEffect(() => { void load(); }, [load]);','首次显示后触发加载','useEffect 注册一段在 React 提交页面更新后执行的逻辑。[load] 表示还要观察 load 的引用是否变化。void 表示这里不使用返回的 Promise。','第一次提交后调用 load，进入第 4 行。页面仍能响应用户操作。真实项目在 load 里也处理了加载提示和请求异常。',3,0,'调用 load()',...ready],
        ['const filtered = useMemo(() => cards.filter(','按最新状态重算','useMemo 保存上次计算的结果。依赖变化时会重新计算。filter 遍历数组，用下一行的条件决定保留哪些元素。','这里跟踪输入“快递”后的这次渲染。原列表有两项，关键词已经变化，React 要重新计算 filtered。',2,0,'两条任务 + 快递',...typed],
        ['  c => c.title.includes(query)), [cards, query]);','只保留标题匹配的任务','c 依次代表每张卡片。includes 检查标题是否包含搜索词。cards 和 query 中任一项改变，都需要重算。','“帮取快递”符合条件，“带杯豆浆”被排除。filter 产生新数组，cards 仍有两条，数据库也没有删记录。',0,0,'筛出 123',...chosen],
        ['return <><input value={query}','让搜索框显示当前值','TSX 允许在 TypeScript 中写界面标签。<> 把输入框和卡片列表放在一起。花括号在标签里读取变量，value 指定输入框显示的内容。','先看输入前的画面。query 为空，两张卡片都可见。用户输入后，第 10 行会把文字送回 React。',2,3,'显示两张卡片',...stored],
        ['  onChange={e => setQuery(e.target.value)} />','把输入传回组件','onChange 接收输入变化事件 e，e.target 是输入框，value 是它当前的文字。输入框的显示值也由 React 状态决定，这叫受控输入。','这次输入“快递”，setQuery 请求更新状态。下一次渲染会回到第 7 行，搜索词本身不会触发列表请求。',3,2,'输入“快递”',...typed],
        ['  {filtered.map(c => <ErrandCardView','给每份任务生成卡片','map 把数组中的每一项变成一个界面元素。大写开头的 ErrandCardView 是项目定义的卡片组件。','遍历的是 filtered，只有 123。React 正在为这张卡片准备新的页面内容。',0,0,'生成一张卡片',...chosen],
        ['    key={c.id} card={c} onChanged={load} />)}</>;','按编号识别，按属性传值','key 帮 React 在同级列表中追踪同一项。card 和 onChanged 是父组件交给子组件的参数，称为 props。传入 load 表示交出函数供稍后调用。','卡片收到 123 的完整对象，显示“帮取快递”和 ¥8.50。124 仍在原列表里，清空搜索就能再次看到它。',0,3,'显示帮取快递',...shown]
      ],
      routes:{4:[[0,1,'GET · campusId=1',...waiting],[1,0,'data 数组 2 条',...received],[0,2,'setCards(两条)']]},
      path:[1,2,3,6,4,9,10,7,8,11,12],
      concept:[
        ['用三份数据读页面','cards 是已经加载的原列表，query 是用户输入，filtered 由前两者计算得出。筛选只覆盖已加载的数据，服务端分页时也只能搜到当前已加载的部分。'],
        ['项目里还有什么','这里把 ErrandCard 简写为 Card，只保留标题匹配。原项目还匹配编号、忽略大小写、按分类和金额处理，并用请求序号防止旧响应覆盖新数据。'],
        ['怎样验收 AI 写的搜索','打开开发者工具的 Network，先等列表加载完成，再输入、清空关键词。应先减少再恢复卡片。若又出现列表请求，查看 Initiator 的调用来源，区分输入事件、推送刷新和定时刷新。']
      ],
      result:'输入“快递”只改变 query，原列表仍有两条。React 根据筛选结果更新页面，最后只显示任务 123。',
      qa:['为什么保留 cards，再计算 filtered？','保留原始数据后，清空关键词就能恢复列表。筛选结果能从原列表和关键词推导出来，另存一份状态容易漏掉同步。useMemo 可以减少重复计算，去掉它也要能得到相同结果。'],
      terms:{
        Card:cardType,api,
        cards:'当前校园已经加载的全部卡片。右侧用编号概括每个对象。',
        setCards:'把请求得到的卡片数组交给 React，供下一次渲染读取。',
        query:'搜索框文字，首次为空，示例中用户输入“快递”。',
        setQuery:'用输入框里的新文字更新搜索词，下一次渲染读取新值。',
        load:'广场的异步加载函数。传 load 表示传递函数，写 load() 才会立即调用。',
        list:['项目 · api.list','向 /api/errands 发 GET 请求。这里参数 1 是校园编号，接口返回当前校园的任务数组。'],
        filtered:'按搜索条件得到的新数组。未匹配的项仍保存在 cards 中。',
        filter:['JavaScript · 数组方法','按条件保留符合要求的元素，返回新的数组。'],
        c:'当前迭代到的一张卡片。filter 会看两张，输入“快递”后 map 只会看到 123。',
        title:'卡片上的任务标题，例如“帮取快递”。',
        includes:['JavaScript · 字符串方法','判断一个字符串里是否含有指定文字，结果是 true 或 false。'],
        input:['HTML · 输入框','浏览器提供的输入控件，这里的 value 和 onChange 将它连接到 React 状态。'],
        value:'第 9 行将 React 状态写入输入框，第 10 行从输入框读取用户刚输入的文字。',
        onChange:['React · 事件属性','把处理函数交给输入框，用户编辑文本时 React 会把事件传给它。'],
        e:'一次输入变化对应的事件对象。',
        target:'事件发生的目标元素，本例是搜索框。',
        map:['JavaScript · 数组方法','把每个匹配的任务对象转换成一个卡片组件元素。'],
        ErrandCardView:['项目 · React 组件','定义在 components/ErrandCard.tsx，负责显示单份任务的标题链接、悬赏和操作。'],
        key:'React 用它区分同一列表里的元素。它由 React 自己使用，组件从 card.id 读取任务编号。',
        id:'任务的字符串编号。即使卡片重新排序，编号也能标识同一任务。',
        card:'父组件传给卡片组件的属性，值是当前任务对象 c。',
        onChanged:'父组件传下来的回调。卡片中的操作改变任务后，可以调用它通知广场重新加载。'
      }
    });
  }
  {
    const route = [['地址','/detail/123']];
    const loading = [...route,['标题区','加载中']];
    const task = [...route,['标题区','帮取快递']];
    const link = [['点击标题','等地址改变','尚未挂载','无请求'],[null,null,null],[]];
    const parsed = [['#/detail/123','取出 123','尚未挂载','无请求'],['"123"',null,null],route];
    const passed = [['#/detail/123','传入编号','收到 123','无请求'],['"123"','"123"',null],route];
    const init = [['#/detail/123','选中详情','等待卡片','无请求'],['"123"','"123"','null'],route];
    const pending = [['显示加载中','详情路由','没有卡片','无请求'],['"123"','"123"','null'],loading];
    const sent = [['显示加载中','详情路由','等待详情','查任务 123'],['"123"','"123"','null'],loading];
    const updated = [['显示加载中','详情路由','已收到卡片','已返回'],['"123"','"123"','卡片 123'],loading];
    const rendered = [['帮取快递','详情路由','渲染标题','已返回'],['"123"','"123"','卡片 123'],task];
    window.unit({
      module:'front',id:'detailui',name:'从卡片到详情',title:'点开任务 123，标题是怎么出现的？',
      summary:'点击卡片先改变网址中的 # 片段。React 据此切到详情页，详情页再请求数据。这里把卡片、App 和 Detail 三处代码按调用顺序排列，跟踪一次成功加载。',
      file:'Detail.tsx',nodes:[['浏览器','screen'],['页面路由','route'],['详情组件','code'],['详情接口','server']],
      vars:[['id','string','App 取出的编号'],['errandId','string','详情组件收到的编号'],['card','Card | null','详情页自己的状态']],
      panel:['web','浏览器画面',['位置','当前显示']],
      lines:[
        ['<a href={"#/detail/" + card.id}>{card.title}</a>','从卡片上的链接出发','a 是链接，href 指定目标。花括号让 React 计算里面的表达式。这里的 card 是上一节父组件传入的列表项。','用户点击“帮取快递”，浏览器地址的片段变成 #/detail/123。这个 # 片段留在浏览器里，详情接口请求要等到第 8 行。',0,0,'点击任务 123',...link],
        ['const id = useHashRoute().split("/")[2];','从路由中取出编号','项目的 useHashRoute 监听 hashchange，返回去掉 # 的路径。split 按斜杠拆分，数组下标从 0 开始。','本例已进入详情分支，路径没有查询串。/detail/123 拆成空串、detail 和 123，第三项是字符串 "123"。原项目还会先去掉查询串。',0,1,'提取 "123"',...parsed],
        ['page = <Detail key={id} errandId={id} />;','让 App 选择详情组件','errandId 是父组件传递的属性。key 帮 React 识别组件实例，切到另一个编号时，新详情组件会建立自己的状态。','App 把编号交给 Detail。列表里的那张卡片没有一起传入，详情页会自己获取最新数据。',1,2,'errandId = "123"',...passed],
        ['function Detail({ errandId }: Props) {','接收父组件的参数','组件是返回界面内容的函数。花括号从传入的对象中取出 errandId。冒号后的 Props 约定这个属性的类型。','Detail 收到字符串 "123"。React 自己使用 key，Detail 从 errandId 取编号。',2,2,'读出编号',...passed],
        ['  const [card, setCard] = useState<Card | null>(null);','给详情数据留位置','竖线表示这个状态允许两种值，一张卡片或 null。初次渲染时还没有接口数据。','右侧的 card 属于详情组件。它从 null 开始，等接口返回后才可以读取 card.title。',2,2,'card = null',...init],
        ['  const [error, setError] = useState("");','准备保存错误提示','用空字符串表示尚无错误。失败时用 setError 保存提示文字，React 会据此更新页面。','此时既没有卡片也没有错误。示例用这两个条件表示加载中，源码还单独维护 loading 和 refreshing。',2,2,'尚无错误',...init],
        ['  useEffect(() => {','登记稍后执行的请求','传给 useEffect 的函数会在 React 提交页面后运行。渲染期间先登记逻辑，函数体里的请求稍后才会发出。','先到第 11 行显示加载提示，再回到第 8 行发请求。动画按实际发生顺序走。',2,2,'登记加载动作',...init],
        ['    api.detail(errandId).then(setCard)','获取详情并更新状态','api.detail 返回 Promise，代表稍后才能拿到的结果。then(setCard) 把函数交出去，成功时由它接收返回的卡片。','发出 GET /api/errands/123。api.ts 检查响应后只交出 data。setCard 让 React 用这张卡片再渲染一次，随后进入第 12 行。',3,2,'返回卡片 123',...updated],
        ['      .catch(() => setError("请重试"));','失败时准备重试提示','catch 登记失败处理函数。它在请求链失败时才调用 setError。','这里演示成功路径，不会执行失败回调。若首次加载失败，error 会有文字，第 11 行就能显示“请重试”。',2,2,'登记失败处理',...sent],
        ['  }, [errandId]);','声明加载依赖','方括号里列出这段逻辑依赖的编号。首次挂载会执行，编号不变时，单纯更新 card 不会让这段逻辑再跑一遍。','同一任务收到数据后只需更新画面。源码还会在切换任务时清理订阅，并阻止过期响应写回。',2,2,'依赖任务编号',...init],
        ['  if (!card) return <p>{error || "加载中"}</p>;','没有卡片时先给出反馈','!card 在 card 为 null 时成立。|| 左边有非空提示就显示它，否则显示右边的“加载中”。return 结束本轮渲染。','第一次渲染先得到加载提示。React 提交它后，第 7 行登记的逻辑才开始请求。收到卡片后的新一轮渲染会跳过这条返回语句。',2,0,'显示加载中',...pending],
        ['  return <h2>{card.title}</h2>;','把新数据渲染为标题','h2 是二级标题，花括号读取当前卡片的 title。React 对比新旧界面并更新浏览器中的对应内容。','标题从加载提示变成“帮取快递”。卡片数据中还有 rewardCents 为 850，实际页面会把它显示为 ¥8.50。',2,0,'显示帮取快递',...rendered],
        ['}','结束详情组件定义','右花括号结束第 4 行的函数体。React 会在后续状态更新时再次调用这个组件。','只要当前组件还保留在页面原位置、身份没有变化，React 就能在多次渲染间保留卡片状态。',2,2,'保留卡片',...rendered]
      ],
      routes:{8:[[2,3,'GET /api/errands/123',...sent],[3,2,'返回卡片 123']]},
      path:[1,2,3,4,5,6,7,10,11,8,12],
      concept:[
        ['两个地址分别给谁看','#/detail/123 让前端选择页面。/api/errands/123 让后端查询任务。前一个在地址栏里看，后一个在开发者工具 Network 的 Fetch/XHR 中看。'],
        ['真实页面怎样区分状态','第 1 行来自卡片，第 2、3 行提炼自 App，后面是 Detail 简例。源码用 Promise.allSettled 等待详情和进度记录，再分别处理。进度为空可显示“还没有进展记录”，即使进度请求失败，成功取得的详情仍能显示。'],
        ['怎样验收 AI 写的详情页','点击 123，对照地址栏编号、请求路径、响应 data.id 和页面标题。节流后应出现加载反馈。首次请求失败时应能重试。若响应正确而标题没变，检查 setCard 收到的对象和渲染时读的字段。']
      ],
      result:'从卡片传进详情组件的是字符串编号。请求成功后，setCard 保存详情数据，React 再渲染出“帮取快递”。',
      qa:['为什么请求成功后不用手动修改标题元素？','标题由 card.title 决定。setCard 通知 React 用新状态重新计算页面。旧画面显示加载提示，新画面返回标题，React 把变化提交给浏览器。'],
      terms:{
        Card:cardType,api,
        a:['HTML · 链接','点击链接后，浏览器根据 href 导航。这个示例只改变当前页面网址的 # 片段。'],
        href:'链接目标。这里由固定前缀 #/detail/ 加任务编号拼成。',
        card:'第 1 行使用列表传入的对象。第 5 行起是详情组件自己的状态，从 null 开始。',
        id:'任务的字符串编号。项目保留字符串，避免很长的编号转成 JavaScript 数值时损失精度。',
        title:'任务标题，示例值为“帮取快递”。',
        useHashRoute:['项目 · 自定义 Hook','src/router.tsx 读取 location.hash 并监听 hashchange，地址变化时更新路由状态。'],
        split:['JavaScript · 字符串方法','在指定分隔符处拆开字符串，返回数组。开头的斜杠会留下第 0 项空字符串。'],
        page:'App 中保存当前页面元素的局部变量。',
        Detail:['项目 · 页面组件','定义在 pages/Detail.tsx。第 3 行使用它，第 4 行开始展示提炼后的组件代码。'],
        key:'相同位置的 Detail 换成不同 key 时，React 重新建立组件实例，避免沿用上一张卡片的状态。',
        errandId:'由 App 显式传给 Detail 的编号，本例为字符串 "123"。',
        Props:['TypeScript · 属性类型','项目为 Detail 声明了包含 errandId 字符串的参数类型。类型信息用于开发期检查。'],
        setCard:'用拿到的详情对象更新组件状态，触发下一次渲染。',
        error:'本例用空字符串表示没有错误。首次请求失败时保存“请重试”。',
        setError:'更新错误提示，让页面在请求失败时显示反馈。',
        detail:['项目 · api.detail','向 /api/errands/ 加字符串编号组成的地址发 GET 请求，成功时得到单张任务卡片。'],
        then:['JavaScript · Promise','登记成功回调。这里的 setCard 将在成功时接收请求封装返回的数据。'],
        catch:['JavaScript · Promise','登记失败回调，处理前面请求链中的拒绝。'],
        p:['HTML · 段落','用这段文字展示加载中或重试提示。'],
        h2:['HTML · 二级标题','浏览器用这个元素展示详情标题。']
      }
    });
  }
})();
