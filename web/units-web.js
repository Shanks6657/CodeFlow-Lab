// 一节只跟踪一次调用。图中的四个位置、局部变量、右侧表格共用同一个时刻的快照。
(() => {
  const ann = text => ['Spring · 注解', text];
  const type = text => ['自定义类型', text];
  const fn = text => ['自定义方法', text];
  const frame = (nodes, vars, rows = []) => [nodes, vars, rows];
  {
    const start = frame(['扫描组件','待创建','待匹配','尚未装配'],[null,null]);
    const found = frame(['已登记两类','待创建','寻找构造器','尚未装配'],[null,null],[['MenuRepo','已登记'],['MenuService','已登记']]);
    const given = frame(['按类型查找','对象 R1','收到 R1','等待赋值'],['R1',null],[['MenuRepo','R1'],['MenuService','创建中']]);
    const saved = frame(['装配中','对象 R1','参数 R1','字段指向 R1'],['R1','R1'],[['MenuRepo','R1'],['MenuService','已存入依赖']]);
    const done = frame(['装配完成','对象 R1','已退出','引用 R1'],[null,'R1'],[['MenuRepo','R1'],['MenuService','可使用']]);
    window.unit({
      module:'web',id:'di',name:'IoC 与依赖注入',title:'菜单服务需要仓储，谁把对象传给它？',
      summary:'Spring 容器负责创建和管理对象，这种安排叫控制反转（IoC）。菜单服务在构造器里声明需要仓储，容器把仓储交给它，这一步叫依赖注入（DI）。',
      concept:[
        ['谁是 Bean','由 Spring 容器管理的对象叫 Bean。这里有两个 Bean，一个负责访问菜单数据，一个处理菜单业务。'],
        ['为什么有两个 repo','构造器参数只在构造器内可见，字段跟随对象存在。把参数里的引用存进字段，以后业务方法就能用它。'],
        ['例子前提','两个类都在 Spring Boot 扫描范围内，只有一个 MenuRepo 类型的 Bean。仓储方法暂时省略。R1 是图里给同一个对象取的代号。']
      ],
      file:'MenuService.java',nodes:[['Spring 容器','box'],['仓储对象','db'],['构造器','code'],['菜单服务','layers']],
      vars:[['repo','MenuRepo','构造器参数'],['this.repo','MenuRepo','服务对象的字段']],panel:['web','容器中的对象',['类型','状态']],
      lines:[
        ['@Repository','登记仓储类型','@Repository 标注一个负责读写数据的组件，Spring 扫描时会发现它。','容器发现了访问菜单数据的候选类型。此时没有查询数据库。',0,0,'扫描仓储',...start],
        ['class MenuRepo {}','定义仓储类','class 后面是类名。空花括号表示这里省去了所有仓储业务方法。','这个类没有写构造器，Java 会提供无参数构造器，Spring 可以用它创建对象。',1,1,'仓储类型',...start],
        ['@Service','登记业务服务','@Service 标记接下来这个类承担业务逻辑，也让组件扫描发现它。','容器现在知道要管理 MenuService 和 MenuRepo。扫描登记与真正创建对象是两件事。',0,0,'登记服务',...found],
        ['class MenuService {','声明菜单服务','左花括号打开类的范围，下面依次写一个字段和一个构造器。','Spring 创建这个类的对象时，会先检查它需要哪些构造参数。',3,3,'服务类型',...found],
        ['    private final MenuRepo repo;','留一个保存仓储的位置','private 限制字段的访问范围，final 要求构造完成前赋值，赋值后不能改指向其他对象。','字段将长期保存仓储引用。这一行只声明字段，还没有把对象放进去。',3,3,'字段待赋值',...found],
        ['    MenuService(MenuRepo repo) {','容器传入仓储','构造器和类同名，没有返回类型。这个类只有一个构造器，Spring 可以直接用它注入依赖。','容器按 MenuRepo 类型找到或创建 R1，再调用构造器。此时参数 repo 指向 R1。',0,2,'传入 R1',...given],
        ['        this.repo = repo;','把引用留在服务里','this 指正在构造的服务对象。左侧 this.repo 是字段，右侧 repo 是参数，等号把右侧的引用保存到左侧。','参数与字段现在都指向同一个 R1。这里没有复制仓储对象。',2,3,'保存 R1',...saved],
        ['    }','结束构造器','右花括号结束构造器的作用域，参数 repo 到这里退出。','字段仍指向 R1。Spring 随后完成初始化，其他组件就能使用这个服务。',2,2,'构造结束',...done],
        ['}','结束类定义','外侧右花括号配对第 4 行，标出 MenuService 的定义范围。','对象的生存时间由容器管理。类定义写完不会销毁服务或仓储。',3,3,'类定义结束',...done]
      ],
      routes:{6:[[0,1,'取得 R1',['解析依赖','对象 R1','等待调用','等待赋值'],[null,null],[['MenuRepo','R1'],['MenuService','创建中']]],[0,2,'传入 R1']]},
      path:[1,3,6,7,8],result:'Spring 创建服务时传入 R1，构造器把引用保存为 this.repo。以后服务使用的就是容器提供的仓储。',
      qa:['为什么常用构造器注入？','构造器直接列出必需依赖，创建对象时就要提供它们。字段可以声明成 final，单元测试也能直接传入替代实现。'],
      terms:{
        '@Repository':ann('将仓储类标记为可扫描的组件，表示它负责访问数据。'),
        '@Service':ann('将业务类标记为可扫描的组件，Spring 负责创建它的实例。'),
        MenuRepo:type('菜单仓储的类型。容器根据这个类型查找应该传入的对象。'),
        MenuService:type('菜单业务类。第 6 行同名且没有返回类型，表示它的构造器。'),
        repo:'第 5 行定义字段，第 6 行定义同名参数。第 7 行 this.repo 选中字段，右边的 repo 读出参数 R1。',
        this:['Java · 当前对象','在构造器里，this 指正在被创建的 MenuService 实例。']
      }
    });
  }
  {
    const idle = frame(['GET /points/7','匹配 show','待调用','7 号有 3 分'],[null,null],[['7','3']]);
    const received = frame(['查询 7 号','id = 7','待调用','7 号有 3 分'],['7',null],[['7','3']]);
    const entered = frame(['等结果','调用服务','id = 7','7 号有 3 分'],['7',null],[['7','3']]);
    const loaded = frame(['等结果','等服务','base = 3','返回 3 分'],['7','3'],[['7','3']]);
    const doubled = frame(['等结果','收到 6','返回 6 分','原值 3 分'],['7',null],[['7','3']]);
    const end = frame(['显示 6 分','响应 6','计算结束','原值 3 分'],[null,null],[['7','3']]);
    window.unit({
      module:'web',id:'layers',name:'三层调用',title:'库里只有 3 分，为什么页面显示 6 分？',
      summary:'Controller 接收请求，Service 负责业务规则，Repository 负责读取和写入数据。这里查询 7 号用户在双倍活动中的展示积分，数据库保留基础分。',
      concept:[
        ['沿调用读','第 3 行调用服务，会先进入第 5 行。第 6 行向仓储取回 3，第 7 行算出 6，最后才回到第 3 行返回。'],
        ['库里写了什么','repo.points(7) 只查询，示例没有写入操作。因此用户看到 6，表里仍然是 3。'],
        ['代码位置','前四行摘自积分控制器，后四行摘自积分服务。已注入 service 和 repo。仓储的 points 方法会按用户编号查询基础分，这里省去其实现。']
      ],
      file:'PointController.java · PointService.java',nodes:[['浏览器','screen'],['控制器','route'],['积分服务','code'],['积分仓储','db']],
      vars:[['id','int','当前方法的用户编号'],['base','int','基础积分']],panel:['web','积分表',['用户编号','基础分']],
      lines:[
        ['@GetMapping("/points/{id}")','匹配积分查询','路径模板里的 {id} 代表一个可变片段。Spring MVC 根据请求方法和路径选择控制器方法。','浏览器请求 GET /points/7，Spring 找到 show 并提取文字 7。',0,1,'GET /points/7',...idle],
        ['public int show(@PathVariable("id") int id) {','控制器取得编号','注解指定从路径取 id，int 要求 Spring 将文字转换成整数。show 声明返回一个整数。','控制器拿到 7，准备交给积分服务。',1,1,'id = 7',...received],
        ['    return service.bonus(id);','调用服务并等待返回','先求 return 后面的表达式。点号表示在 service 对象上调用 bonus，传入当前 id 的值。','把 7 交给第 5 行，等第 7 行交回 6 才能返回。Spring 将整数 6 写进响应。',1,0,'响应 6',...end],
        ['}','结束控制器方法','这个右花括号配对第 2 行。下面的代码摘自另一个类。','show 的职责到此结束。服务方法在上方调用发生时执行。',1,1,'控制器边界',...end],
        ['public int bonus(int id) {','积分服务收到编号','这里的 id 是另一个方法自己的参数。调用者把整数 7 的值复制进来。','服务接到计算任务，先查基础分，再应用双倍规则。',1,2,'bonus(7)',...entered],
        ['    int base = repo.points(id);','请求仓储查询基础分','先执行 repo.points(id)，等查询返回后把结果存进局部整数变量 base。','仓储按编号 7 找到一行，返回基础分 3。服务只需要使用这个数字。',3,2,'base = 3',...loaded],
        ['    return base * 2;','服务应用活动规则','星号表示乘法，return 把计算结果交给调用它的第 3 行。','服务计算 3 × 2 得到 6。控制器拿到这个结果，数据库没有变化。',2,1,'返回 6',...doubled],
        ['}','结束积分服务方法','该右花括号结束 bonus 的定义，里面声明的 base 只在方法内有效。','服务的局部变量退出，计算结果已经交回控制器。',2,2,'服务方法边界',...doubled]
      ],
      routes:{
        3:[[1,1,'准备 bonus(7)',...received],[1,2,'bonus(7)',...entered],
           [2,3,'points(7)',['等结果','等服务','查基础分','查询 7 号'],['7',null],[['7','3']]],
           [3,2,'返回 3',...loaded],[2,1,'3 × 2 = 6',...doubled],[1,0,'响应 6']],
        6:[[2,3,'points(7)',['等结果','等服务','查基础分','查询 7 号'],['7',null],[['7','3']]],[3,2,'返回 3']]
      },
      path:[1,2,3],result:'7 从控制器传给服务和仓储，基础分 3 沿原路返回，服务把它变成展示分 6，页面最终收到 6。',
      qa:['三层各自负责什么？','控制器处理 HTTP 参数和响应，服务层组织业务规则和调用顺序，仓储封装数据访问。本例改双倍规则只需要改服务。'],
      terms:{
        '@GetMapping':ann('把 GET /points/7 对应到下面的控制器方法。'),
        '@PathVariable':ann('按路径模板里的名称取出编号 7。'),
        show:fn('控制器入口，接收编号并返回活动积分。'),id:'用户编号。控制器和服务的 id 是两个分别声明的参数，这次值都是 7。',
        service:'控制器中已注入的积分服务对象。',bonus:fn('第 3 行调用它，第 5 行定义它，计算当前展示积分。'),
        repo:'服务中已注入的积分仓储对象。',points:fn('按编号查基础分的仓储方法。这里返回 3。'),base:'用来保存查到的原始积分 3。'
      }
    });
  }
  {
    const input = frame(['边长 4','待读取','等参数','待生成'],[null,null],[['请求','{"side":4}']]);
    const read = frame(['已发出','读出 side','box.side = 4','待生成'],['Size(4)',null],[['请求','{"side":4}']]);
    const counted = frame(['等响应','已转换','area = 16','待生成'],['Size(4)','16'],[['请求','{"side":4}']]);
    const done = frame(['看到 16','已写出','返回 Card','面积 16'],[null,null],[['请求','{"side":4}'],['响应','{"area":16}']]);
    window.unit({
      module:'web',id:'dto',name:'DTO、VO 与 JSON',title:'传过去的是边长，收到的怎么变成了面积？',
      summary:'JSON 是传输数据的文本格式。这里用输入对象 DTO 接收正方形边长，再用展示对象 VO 把面积送回页面。',
      concept:[
        ['为什么两个类型','请求只需要 side，响应只需要 area。两个类分别说清楚客户端该交什么、能拿到什么。DTO 泛指传输数据的对象，这里的 VO 取 View Object 的含义。'],
        ['谁负责转换','Spring MVC 使用消息转换器。这里由 Jackson 把 JSON 读成 Java 对象，叫反序列化。把结果对象写成 JSON 叫序列化。'],
        ['例子前提','两个 record 和方法位于 @RestController 类中。使用支持 record 的 Jackson，客户端用 application/json 提交并接收 JSON。']
      ],
      file:'AreaController.java',nodes:[['浏览器','screen'],['JSON 转换','route'],['面积方法','code'],['结果对象','box']],
      vars:[['box','Size','输入对象'],['area','int','面积']],panel:['web','HTTP 正文',['方向','JSON']],
      lines:[
        ['record Size(int side) {}','定义输入形状','record 声明记录类，括号里的 int side 约定只接收一个整数边长。Java 自动生成同名读取方法。','输入 JSON 的 side 对应这里的 side。定义类型时尚未读取本次请求。',2,2,'输入类型',...input],
        ['record Card(int area) {}','定义页面拿到的字段','Card 也是记录类。它的构造器接收一个整数，组件名 area 决定默认输出的字段名。','返回的 JSON 只含面积，不会把输入对象的 side 顺带发回。',3,3,'输出类型',...input],
        ['@PostMapping("/area")','接收计算请求','注解让 Spring 把 POST /area 的请求交给下面的 square。','浏览器在请求体放入 {"side":4}，消息转换器准备读取。',0,1,'{"side":4}',...input],
        ['public Card square(@RequestBody Size box) {','把 JSON 读进对象','@RequestBody 指明从请求体取数据，Size 指明目标类型，box 是方法里使用的变量名。','Jackson 构造 Size(4)，Spring 把这个对象传给 square。box.side() 现在能取到整数 4。',1,2,'Size(4)',...read],
        ['    int area = box.side() * box.side();','取出边长并相乘','每次调用 side() 都从同一个对象读出边长。星号执行乘法，结果赋给 area。','两次都读到 4，所以 area 保存 4 × 4 的结果 16。',2,2,'4 × 4 = 16',...counted],
        ['    return new Card(area);','创建输出对象并返回','new 调用 Card 的构造器，括号里传入面积 16。return 把对象交给 Spring。','Spring 通过 Jackson 把 Card(16) 写成 {"area":16}。浏览器读到新的字段 area。',1,0,'{"area":16}',...done],
        ['}','结束方法','右花括号配对第 4 行，box 和 area 的作用域到这里结束。','请求已经处理完成。页面拿到的是 JSON 文本。',2,2,'方法结束',...done]
      ],
      routes:{6:[[2,3,'Card(16)',['等响应','等返回值','构造 Card','area = 16'],['Size(4)','16'],[['请求','{"side":4}']]],[3,1,'交回对象',['等响应','序列化','已返回','Card(16)'],[null,null],[['请求','{"side":4}']]],[1,0,'{"area":16}']]},
      path:[3,4,5,6],result:'同一个接口可以有不同的输入和输出结构。JSON 中的 side 变成 Java 中的边长 4，输出对象把面积 16 映射为 area。',
      qa:['JSON 和 DTO 有什么关系？','JSON 是传输格式，DTO 是承载数据的对象。Spring MVC 可以把请求 JSON 反序列化成 DTO，再把返回对象序列化成响应 JSON。'],
      terms:{
        Size:type('输入记录类，保存一个整数边长。'),Card:type('输出记录类，创建 Card(16) 时面积为 16。'),
        side:['记录组件及读取方法','声明时表示边长，写成 box.side() 时调用 Java 生成的方法，读出 4。'],
        area:'Card 中的组件名称，也是方法里计算出的局部变量名。构造对象时把后者的 16 传给前者。',
        '@PostMapping':ann('接收向 /area 提交的数据。'),'@RequestBody':ann('读取 HTTP 请求体，按声明的 Size 类型转换。'),
        square:fn('正方形面积计算入口。参数类型是 Size，返回类型是 Card。'),box:'持有当前的 Size(4) 对象。'
      }
    });
  }
  {
    const start = frame(['提交 3 人','待转换','待校验','待调用'],[null],[['要求','1 至 4 人']]);
    const read = frame(['已发送','Seat(3)','待校验','待调用'],[null],[['人数','3']]);
    const lower = frame(['等结果','Seat(3)','下限通过','待调用'],[null],[['3 ≥ 1','通过']]);
    const both = frame(['等结果','Seat(3)','两项通过','收到 Seat'],['Seat(3)'],[['3 ≥ 1','通过'],['3 ≤ 4','通过']]);
    const done = frame(['收到 3 人','完成','通过','返回 3'],[null],[['3 ≥ 1','通过'],['3 ≤ 4','通过']]);
    window.unit({
      module:'web',id:'valid',name:'参数校验',title:'预约自习室，谁检查人数在 1 到 4 之间？',
      summary:'参数校验是在进入业务方法前检查输入是否符合规则。这里用两个注解声明人数上下限，用 @Valid 让 Spring MVC 触发检查。',
      concept:[
        ['谁检查','Jakarta Bean Validation 定义了约束注解。Spring MVC 绑定请求参数时调用校验器，本例由 Hibernate Validator 执行检查。'],
        ['什么时候检查','请求体先转换成 Seat 对象，校验通过后才调用控制器方法。图里分开看两条约束，校验器不保证二者的执行顺序。'],
        ['例子前提','Spring Boot 3 工程已引入 Web 与 Validation starter。代码位于 @RestController 中，接收 {"count":3}，这里只核对人数，不创建预约。']
      ],
      file:'SeatController.java',nodes:[['浏览器','screen'],['Spring MVC','route'],['校验器','shield'],['控制器','code']],
      vars:[['seat','Seat','通过校验的请求对象']],panel:['web','本次校验',['条件','结果']],
      lines:[
        ['record Seat(@Min(1) @Max(4) int count) {}','声明可接受的人数','两个约束都放在整数 count 前。@Min(1) 要求至少 1 人，@Max(4) 要求至多 4 人，两端都允许相等。','Seat 给预约人数制定范围。写下约束只是在定义规则，检查由校验器执行。',2,2,'定义 1 至 4',...start],
        ['@PostMapping("/seats/check")','接收人数核对请求','Spring 根据 POST 和路径匹配下方方法，后续要先准备好这个方法的参数。','浏览器提交 {"count":3}，Spring 准备把它转成 Seat。',0,1,'{"count":3}',...start],
        ['public int check(@Valid @RequestBody Seat seat) {','先转换，再校验，最后传参','@RequestBody 指定从正文读取 Seat。@Valid 触发对这个对象的约束校验。两者在源码中的左右位置不代表执行顺序。','框架创建 Seat(3)。3 同时满足不小于 1 和不大于 4，控制器因此收到了 seat。',1,3,'传入 Seat(3)',...both],
        ['    return seat.count();','读取已核对的人数','count() 是 record 自动生成的读取方法。return 把读到的整数交给 Spring。','本次结果是 3。页面可以展示人数，是否仍有空房需要业务层另查。',1,0,'人数 3',...done],
        ['}','结束人数核对','右花括号配对第 3 行，限定参数 seat 在方法体中的可见范围。','此次核对到此结束，没有写入预约记录。',3,3,'方法结束',...done]
      ],
      routes:{
        3:[[1,1,'Seat(3)',...read],[1,2,'3 ≥ 1',...lower],[2,1,'3 ≤ 4',['等结果','可以调用','两项通过','待调用'],[null],both[2]],[1,3,'传入 Seat(3)']],
        4:[[3,1,'返回 3',['等结果','写响应','通过','返回 3'],[null],both[2]],[1,0,'人数 3']]
      },
      path:[2,3,4],result:'@Min 与 @Max 描述人数规则，@Valid 触发对象校验。3 在允许范围内，check 得到 Seat(3) 并返回人数。',
      qa:['@Valid 和 @Min 分别负责什么？','@Valid 在这个方法参数上触发对象校验，@Min 声明字段要满足的下限。人数范围可以这样校验，是否有空房仍要读取业务数据。'],
      terms:{
        Seat:type('预约核对请求，内部只有人数。'),'@Min':['Jakarta Validation · 约束','允许人数等于或高于 1。'],
        '@Max':['Jakarta Validation · 约束','允许人数等于或低于 4。'],count:['记录组件及读取方法','表示人数。seat.count() 读出已核对的整数 3。'],
        '@PostMapping':ann('匹配 POST /seats/check。'),check:fn('参数准备完毕且校验通过后，Spring 调用这个方法。'),
        '@Valid':['Jakarta Validation · 注解','提示 Spring MVC 对解析出的 Seat 执行约束校验。'],
        '@RequestBody':ann('从请求正文读取 JSON，转换为一个 Seat 对象。'),seat:'当前方法收到的预约信息，人数为 3。'
      }
    });
  }
  {
    const start = frame(['查询 9 号书','未找到','等待异常','待匹配'],[null],[['请求','GET /books/9']]);
    const matched = frame(['等响应','中止查询','已匹配','等待调用'],[null],[['资源','9 号书'],['异常','BookMissing']]);
    const caught = frame(['等响应','中止查询','匹配异常','进入 missing'],['BookMissing'],matched[2]);
    const status = frame(['等响应','已退出','状态 404','准备正文'],['BookMissing'],[['HTTP 状态','404']]);
    const done = frame(['图书不存在','已退出','已响应','处理完成'],[null],[['HTTP 状态','404'],['正文','图书不存在']]);
    window.unit({
      module:'web',id:'advice',name:'统一异常处理',title:'找不到 9 号书，谁决定页面收到 404？',
      summary:'统一异常处理把同类异常到 HTTP 响应的转换集中在一个地方。书籍查询只表达“书不存在”，处理器负责选择状态码和提示文字。',
      concept:[
        ['只看一次请求','请求 GET /books/9，查询方法找不到书并执行 throw new BookMissing()。下面只看 Spring MVC 如何把这一次异常变成响应。'],
        ['两个输出','HTTP 状态码告诉客户端资源未找到，响应正文提供可显示的文字。这两项分别由 @ResponseStatus 和返回值提供。'],
        ['例子前提','代码位于 Spring Boot 的组件扫描范围，控制器没有自己的异常处理方法。例子使用专门的异常类型，避免把其他故障解释成图书不存在。']
      ],
      file:'BookAdvice.java',nodes:[['浏览器','screen'],['查书方法','search'],['Spring MVC','route'],['异常处理器','shield']],
      vars:[['ex','BookMissing','传入的异常对象']],panel:['web','本次请求',['项目','值']],
      lines:[
        ['class BookMissing extends RuntimeException {}','定义找不到书的异常','extends 表示继承。BookMissing 继承 RuntimeException，用一个专门的类型表达查不到书。','声明异常类不会抛出异常。这里假定查询方法已经在找不到 9 号书时抛出了它。',1,1,'异常类型',...start],
        ['@RestControllerAdvice','登记统一处理器','这个注解让 Spring 扫描到一组跨控制器的处理方法，返回值默认写入响应体。','多个接口抛出 BookMissing 时可以共用同一个处理方法。',3,3,'登记规则',...start],
        ['class BookAdvice {','定义处理器类','类名由程序员指定，左花括号内存放处理方法。','这个类专门把异常转成可供页面读取的 HTTP 响应。',3,3,'处理器类型',...start],
        ['    @ExceptionHandler(BookMissing.class)','按异常类型查找方法','BookMissing.class 表示这个异常类型本身。Spring 用它判断下方方法能处理什么异常。','本次查询抛出 BookMissing，Spring MVC 找到匹配的 missing 方法。',2,2,'匹配 missing',...matched],
        ['    @ResponseStatus(HttpStatus.NOT_FOUND)','指定 404','HttpStatus 是 HTTP 状态枚举，其中 NOT_FOUND 的数值为 404。框架在处理返回值时应用这个状态。','匹配到此方法后，响应按“资源未找到”处理。这里单独展示状态码的来源。',2,2,'HTTP 404',...status],
        ['    String missing(BookMissing ex) {','接收本次异常','参数 ex 接收抛出的异常对象。方法声明返回一段字符串。','Spring 调用处理器时把异常交进来。示例使用固定提示，无需读取 ex 的内部信息。',2,3,'传入异常',...caught],
        ['        return "图书不存在";','返回页面能读的提示','return 交回一个普通字符串。Spring MVC 按类上的约定把它写入响应体。','浏览器收到 HTTP 404 和正文“图书不存在”。其他查书接口也能沿用这条规则。',2,0,'404 · 图书不存在',...done],
        ['    }','结束异常处理方法','内侧右花括号结束 missing，参数 ex 的作用域也到这里结束。','本次异常已交给 Spring MVC 处理。',3,3,'方法结束',...done],
        ['}','结束处理器类','外侧右花括号配对第 3 行，表示类的定义到这里结束。','处理规则仍由 Spring 管理，后续请求可以复用。',3,3,'类定义结束',...done]
      ],
      routes:{
        4:[[1,2,'BookMissing',['等响应','抛出异常','查找规则','待匹配'],[null],[['异常','BookMissing']]],[2,2,'匹配 missing']],
        7:[[3,2,'图书不存在',['等响应','已退出','写入正文','返回提示'],[null],done[2]],[2,0,'404 · 图书不存在']]
      },
      path:[4,6,5,7],result:'查书方法抛出 BookMissing，Spring MVC 找到统一处理器。响应的状态为 404，正文为“图书不存在”。',
      qa:['统一异常处理有什么用？','把异常类型、HTTP 状态码和响应格式的映射集中维护，避免每个控制器重复捕获同类异常。业务层仍需用明确的异常表达具体原因。'],
      terms:{
        BookMissing:type('专门表示图书未找到的异常类型。'),extends:['Java · 继承','让 BookMissing 继承右侧异常类的能力。'],
        RuntimeException:['Java 标准库 · 异常类','运行时异常的基类。抛出其子类时，Java 不强制调用方捕获或声明。'],
        '@RestControllerAdvice':ann('集中声明可用于多个控制器的处理规则，返回值写进响应体。'),BookAdvice:type('集中放置图书异常处理方法的类。'),
        '@ExceptionHandler':ann('指定下方的方法负责处理 BookMissing。'),class:['Java · 类','行首 class 用于定义类型，点号后的 .class 用于取得代表这一类型的 Class 对象。'],
        '@ResponseStatus':ann('规定调用本方法处理异常时采用的 HTTP 响应状态。'),HttpStatus:['Spring · 枚举','以名字表示 HTTP 状态，避免只写难记的数字。'],
        NOT_FOUND:['Spring · 枚举常量','资源不存在，对应 HTTP 状态 404。'],missing:fn('处理 BookMissing，给页面返回一段提示。'),ex:'这一次查书时抛出的异常对象。'
      }
    });
  }
  {
    const pending = frame(['GET /menu','已匹配','等待调用','未执行'],[null,null],[]);
    const ready = frame(['等待菜单','调用拦截器','拿到请求','未执行'],['GET /menu',null],[]);
    const read = frame(['等待菜单','等待判断','path = /menu','未执行'],['GET /menu','/menu'],[]);
    const printed = frame(['等待菜单','等待判断','记录路径','未执行'],['GET /menu','/menu'],[['访问日志','/menu']]);
    const done = frame(['等待菜单','继续分派','已放行','进入方法'],[null,null],[['访问日志','/menu']]);
    window.unit({
      module:'web',id:'interceptor',name:'MVC 拦截器',title:'控制器还没执行，谁记录了访问路径？',
      summary:'拦截器是 Spring MVC 在处理请求的特定阶段调用的组件。这里在菜单控制器执行前，先记录本次访问的路径。',
      concept:[
        ['什么时候进来','Spring MVC 先为 GET /menu 找到处理方法，再调用拦截器的 preHandle。它的布尔返回值决定是否继续处理。'],
        ['谁看到输出','System.out.println 写到服务器的标准输出。浏览器仍然等待控制器返回菜单。'],
        ['例子前提','代码位于实现 HandlerInterceptor 的类里，已通过 WebMvcConfigurer 注册并匹配 /menu。这里仅有一个拦截器，演示使用控制台输出。']
      ],
      file:'VisitInterceptor.java',nodes:[['浏览器','screen'],['Spring MVC','route'],['拦截器','code'],['控制器','layers']],
      vars:[['req','HttpServletRequest','本次请求'],['path','String','请求路径']],panel:['web','服务端输出',['用途','内容']],
      lines:[
        ['@Override','实现已有的接口方法','@Override 要求编译器核对下面的方法确实覆盖了接口或父类中的方法。','这里要实现 HandlerInterceptor 的 preHandle。注册拦截器的工作已在配置类中完成。',2,2,'核对方法',...pending],
        ['public boolean preHandle(','在控制器执行前接收调用','public 表示公开，boolean 表示返回真或假。左圆括号打开参数列表。','Spring MVC 已经找到了菜单方法，接着调用 preHandle 准备决定是否继续。',1,2,'调用 preHandle',...pending],
        ['        HttpServletRequest req,','接收请求对象','第一个参数的类型是 Servlet 请求接口，req 是自己取的名字。末尾逗号说明还有参数。','Spring 把这次 GET /menu 的请求对象传进来，里面有地址、请求头等信息。',1,2,'GET /menu',...ready],
        ['        HttpServletResponse res,','接收响应对象','第二个参数代表正在准备的 HTTP 响应。这里按接口规定接收它。','这次只写访问日志，保留 res 给后续处理流程使用。',2,2,'响应待写',...ready],
        ['        Object handler) {','接收目标处理器','handler 指向匹配到的处理器。接口用 Object 接收，右圆括号结束参数，左花括号开始方法体。','本例的 handler 代表已匹配的菜单处理方法。三个参数由 Spring 在同一次调用中提供。',2,2,'参数就绪',...ready],
        ['    String path = req.getRequestURI();','读出请求路径','点号在 req 上调用 getRequestURI()，把返回的字符串赋给局部变量 path。','当前请求路径是 /menu。即便网址带上查询参数，这个方法也不包含问号后的部分。',2,2,'path = /menu',...read],
        ['    System.out.println(path);','记录路径','println 把括号里的字符串写入标准输出并换行。','服务端控制台出现 /menu，控制器此时还没执行。',2,2,'输出 /menu',...printed],
        ['    return true;','允许继续执行','true 是布尔值。return 结束当前方法，把放行决定交还给 Spring MVC。','Spring MVC 收到 true，接下来可以调用菜单控制器。',1,3,'执行菜单方法',...done],
        ['}','结束拦截器方法','右花括号闭合第 5 行打开的方法体，本次调用的局部变量离开作用域。','日志已经写出，后续菜单查询由控制器负责。',2,2,'方法结束',...done]
      ],
      routes:{8:[[2,1,'true',['等待菜单','允许继续','返回 true','等待执行'],[null,null],printed[2]],[1,3,'执行菜单方法']]},
      path:[2,3,6,7,8],result:'Spring MVC 在调用控制器前先调用 preHandle，拦截器打印 /menu 并返回 true，菜单方法随后执行。',
      qa:['Filter 和 MVC 拦截器的执行位置有什么区别？','Filter 属于 Servlet 过滤器链，可以在请求进入 DispatcherServlet 前处理。MVC 拦截器在匹配处理器后参与执行，preHandle 能拿到目标处理器。'],
      terms:{
        '@Override':['Java · 注解','让编译器检查方法签名是否正确覆盖接口里的方法。'],preHandle:['Spring MVC · 回调','处理器执行前由框架调用，返回 true 表示允许继续。'],
        HttpServletRequest:['Servlet · 请求接口','封装这次 HTTP 请求的信息。'],req:'本次请求对象，访问路径为 /menu。',
        HttpServletResponse:['Servlet · 响应接口','通过这个对象可以设置响应头、状态和正文。'],res:'当前响应对象，本例无需写入。',
        handler:'Spring MVC 已找到的目标处理器。',path:'用来保存读取到的 /menu。',getRequestURI:['Servlet · 方法','读取请求 URI 的路径部分，不含查询串。'],
        out:['Java 标准库 · 字段','标准输出流，这里在服务端控制台查看。'],println:['Java 标准库 · 方法','打印访问路径并换行。']
      }
    });
  }
  {
    const sent = frame(['访问 /account','认证通过','准备参数','等待调用'],[null,null],[['认证状态','已通过'],['sub','u7']]);
    const ready = frame(['等待结果','已认证','取得主体','收到 Jwt'],['已验证',null],sent[2]);
    const read = frame(['等待结果','已认证','完成绑定','id = u7'],['已验证','u7'],sent[2]);
    const done = frame(['账号 u7','已认证','响应已发送','交回账号'],[null,null],[['sub','u7'],['响应','账号 u7']]);
    window.unit({
      module:'web',id:'jwt',name:'JWT 与身份',title:'网址里没写用户编号，控制器怎么知道是 u7？',
      summary:'JWT 是一种携带声明的令牌格式。这里的登录用户携带签名令牌访问个人页面，Spring Security 已完成验证，控制器从认证主体中读取账号。',
      concept:[
        ['令牌里有什么','本例的签名 JWT 由头部、载荷、签名组成。载荷里的 sub 表示主体标识。签名用于验证来源和内容完整性，载荷本身仍可读取。'],
        ['谁负责验证','客户端通过 Authorization 请求头携带 Bearer 令牌。示例从验证完成后开始，控制器只接收框架提供的认证主体。确认身份后，具体操作仍需检查权限。'],
        ['例子前提','Spring Security 资源服务器已配置令牌验证，/account 要求登录。当前已认证主体是 Jwt，本系统约定 sub 为账号，值为 u7。']
      ],
      file:'AccountController.java',nodes:[['浏览器','screen'],['安全上下文','shield'],['Spring MVC','route'],['控制器','code']],
      vars:[['token','Jwt','已验证的主体'],['id','String','当前账号']],panel:['web','认证信息摘要',['项目','值']],
      lines:[
        ['@GetMapping("/account")','进入个人账号接口','这个注解指定 GET 请求路径。请求进入 Spring MVC 时，当前身份已由安全组件确认。','浏览器访问 /account，地址里没有账号参数。框架可从当前请求的安全上下文取得身份。',0,2,'GET /account',...sent],
        ['public String account(','声明返回账号文字','String 是返回类型，account 是接口方法名。下一行给出所需参数。','方法要使用当前登录者的身份，接下来由框架提供这个参数。',3,3,'账号入口',...sent],
        ['        @AuthenticationPrincipal Jwt token) {','取得已验证的认证主体','@AuthenticationPrincipal 让参数解析器从当前认证信息中取出主体。这里主体类型为 Jwt，参数名为 token。','Spring MVC 把代表这次已验证身份的 Jwt 对象交给 account。这里没有重新解析请求头。',2,3,'传入 Jwt',...ready],
        ['    String id = token.getSubject();','读取主体标识','getSubject() 读取令牌声明中的 sub 字段，字符串结果保存在 id 里。','本系统用 sub 表示账号，因此这次得到 u7。其他系统对账号字段的约定可能不同。',3,3,'id = u7',...read],
        ['    return "账号 " + id;','只返回账号文字','加号把固定文字和 id 拼接。return 将结果交给 Spring 写进响应。','浏览器收到“账号 u7”，响应里只包含要展示的账号。',2,0,'账号 u7',...done],
        ['}','结束控制器方法','右花括号闭合方法，参数 token 和局部变量 id 的作用域结束。','当前接口处理完成。后续请求要按各自的认证信息确认身份。',3,3,'方法结束',...done]
      ],
      routes:{3:[[1,2,'已认证主体',['等待结果','已认证','取得 Jwt','等待调用'],[null,null],sent[2]],[2,3,'传入 Jwt']],5:[[3,2,'账号 u7',['等待结果','已认证','写响应','已返回'],[null,null],sent[2]],[2,0,'账号 u7']]},
      path:[1,3,4,5],result:'已验证的 Jwt 主体来自安全上下文，getSubject() 读出 sub 的值 u7，控制器只返回需要展示的账号。',
      qa:['JWT 里的 sub 能直接当作权限吗？','sub 标识主体。服务端先按配置验证令牌，再依据权限和资源归属决定能做什么。仅仅读到账号不能证明有权访问某个资源。'],
      terms:{
        '@GetMapping':ann('把 GET /account 指向当前账号接口。'),account:fn('读取已认证账号并返回显示文字。'),
        '@AuthenticationPrincipal':['Spring Security · 注解','让参数解析器从当前认证对象中提取 principal，也就是认证主体。'],
        Jwt:['Spring Security · 类型','本例中承载已验证令牌声明的 Java 对象类型。'],token:'当前已认证的 Jwt 对象，本例只读取它的主体标识。',
        id:'本系统的账号，来自主体字段 sub，值为 u7。',getSubject:['Spring Security · 方法','读取 Jwt 中名为 sub 的主体标识，返回字符串。']
      }
    });
  }
  {
    const before = frame(['请求打印','匹配规则','待进入','尚未执行'],[null,null],[]);
    const enter = frame(['等待结果','转交切面','拿到调用','尚未执行'],['print()',null],[]);
    const logged = frame(['等待结果','代理中','已记日志','尚未执行'],['print()',null],[['1','开始打印']]);
    const value = frame(['等待结果','代理中','result = 完成','返回完成'],['print()','完成'],[['1','开始打印'],['2','完成打印']]);
    const done = frame(['收到完成','返回结果','已退出','已执行'],[null,null],value[2]);
    window.unit({
      module:'web',id:'aop',name:'AOP 与代理',title:'打印方法里没写日志，谁先输出了“开始打印”？',
      summary:'AOP 把多个方法都可能需要的通用操作集中起来。Spring 用代理接住调用，先执行切面中的日志，再让原来的打印方法继续执行。',
      concept:[
        ['代理做什么','调用方从 Spring 拿到代理对象。调用它的 print() 时，代理会检查哪些切面规则匹配这次调用。'],
        ['怎么看环绕通知','@Around 允许在目标方法前后安排操作。proceed() 把控制交给后续调用链，本例接着执行一次原方法。最后还要把结果交还调用者。'],
        ['例子前提','工程已启用 Spring AOP，切面在扫描范围内。其他组件通过代理调用 demo.PrintService 的 public String print()，它打印一张小票并返回“完成”。这里只配置一个切面。']
      ],
      file:'PrintAspect.java',nodes:[['调用者','user'],['Spring 代理','route'],['日志切面','layers'],['打印服务','code']],
      vars:[['job','ProceedingJoinPoint','当前调用'],['result','Object','原方法返回值']],panel:['web','操作顺序',['次序','操作']],
      lines:[
        ['@Aspect','声明切面','@Aspect 标记这个类包含切面规则，Spring AOP 从其中识别要增加的操作。','本例把打印开始前的日志集中放在这个类中。',2,2,'切面类型',...before],
        ['@Component','交给容器管理','@Component 让组件扫描发现这个类并把它注册成 Bean。','切面纳入 Spring 管理后，框架才能把它的通知应用到合适的方法。',1,1,'登记组件',...before],
        ['class PrintAspect {','定义日志切面类','class 后面给出类名，左花括号打开切面类的范围。','下面定义一条匹配规则和一段要执行的代码。',2,2,'日志切面',...before],
        ['    @Around("execution(* demo.PrintService.print())")','匹配打印方法','@Around 声明环绕通知。execution 匹配方法执行，星号允许任意返回类型，最后的 print() 指定无参数打印方法。','外部调用经过 Spring 代理，发现这次 print() 符合规则，于是先进入下面的 log。',0,1,'print()',...before],
        ['    public Object log(ProceedingJoinPoint job)','接收这次方法调用','Object 能接收本例返回的字符串。ProceedingJoinPoint 是环绕通知拿到的调用对象，变量名为 job。','代理把本次打印调用交给切面。此时原来的打印方法还没执行。',1,2,'交给 log',...enter],
        ['            throws Throwable {','声明可以把异常继续传出','throws 是方法声明的一部分。proceed() 的签名允许抛出 Throwable，这里将它继续交给上层处理。','这行只说明方法签名。当前打印请求正常继续，左花括号开始方法体。',2,2,'方法声明',...enter],
        ['        System.out.println("开始打印");','先记录开始日志','println 将固定字符串写到服务端标准输出，执行完才继续到下一行。','控制台已经出现“开始打印”，实际小票还没有打印。',2,2,'开始打印',...logged],
        ['        Object result = job.proceed();','继续执行原方法','在当前调用对象上执行 proceed()。右侧执行完以后，把返回值赋给左侧 result。','调用进入 PrintService.print()。打印服务输出小票并返回字符串“完成”，切面接住这个值。',3,2,'返回完成',...value],
        ['        return result;','把结果交还调用者','return 将保存在 result 中的原始结果交回代理，再由代理返回给调用者。','调用者收到“完成”。增加日志没有改变原来的打印结果。',1,0,'完成',...done],
        ['    }','结束环绕通知','内层右花括号结束 log 的方法体。','此次通知执行结束，job 和 result 都是本次调用的局部数据。',2,2,'通知结束',...done],
        ['}','结束切面类','外层右花括号配对第 3 行。','这条匹配规则仍可以用于下一次经过代理的打印调用。',2,2,'类定义结束',...done]
      ],
      routes:{8:[[2,3,'proceed()',['等待结果','代理中','等待结果','正在打印'],['print()',null],logged[2]],[3,2,'完成']],9:[[2,1,'返回结果',['等待结果','收到完成','已退出','已执行'],[null,null],value[2]],[1,0,'完成']]},
      path:[4,5,7,8,9],result:'外部调用先经过代理进入切面。切面打印日志，proceed() 执行原来的打印方法，结果“完成”再沿代理返回。',
      qa:['为什么同一个类里直接调用另一个方法，切面可能不执行？','Spring AOP 的通知依赖代理拦截。目标对象内部通过 this 直接调用自己的方法，通常不会重新经过代理，因此这次内部调用可能绕过通知。'],
      terms:{
        '@Aspect':['AspectJ · 注解','表明 PrintAspect 是放置切面规则的类。'],'@Component':ann('让组件扫描把切面对象纳入容器管理。'),
        PrintAspect:type('把打印日志和匹配规则放在一起的类。'),'@Around':['AspectJ · 注解','指定对匹配的方法执行环绕通知。'],
        '"execution(* demo.PrintService.print())"':['切点表达式','匹配 demo 包 PrintService 的无参数 print 方法，星号表示不限制返回类型。'],
        log:fn('代理进入的通知方法，在实际打印前输出日志。'),ProceedingJoinPoint:['AspectJ · 接口','代表这次被拦截的调用，提供继续执行的入口。'],
        job:'此次 print() 调用对应的对象，可以用它继续执行。',throws:['Java · 异常声明','方法允许把指定类型的异常继续交给调用者。'],
        Throwable:['Java 标准库 · 类型','Java 中异常和错误的共同父类，proceed 的声明使用这个类型。'],
        out:['Java 标准库 · 字段','服务端的标准输出流。'],println:['Java 标准库 · 方法','本次先打印一行开始日志。'],
        result:'暂时保存目标方法返回的字符串“完成”。',proceed:['AspectJ · 方法','让后续调用链继续运行，本例接着执行原来的 print 方法。']
      }
    });
  }
  {
    const init = frame(['上限 4','读取配置','待创建','待访问'],[null],[['room.limit','4']]);
    const ready = frame(['上限 4','已转换','limit = 4','待访问'],['4'],init[2]);
    const ask = frame(['上限 4','匹配方法','limit = 4','请求上限'],['4'],init[2]);
    const done = frame(['上限 4','响应 4','limit = 4','最多 4 人'],['4'],[['room.limit','4'],['接口响应','4']]);
    window.unit({
      module:'web',id:'config',name:'配置注入',title:'自习室限坐 4 人，代码里为什么找不到数字 4？',
      summary:'配置注入把部署时提供的设置交给 Java 对象。这里把人数上限放在配置文件，Spring 创建控制器时读取它，页面随后向控制器查询。',
      concept:[
        ['数字写在哪里','本例在 application.properties 中写 room.limit=4。等号左侧是配置键，右侧是要提供的值。'],
        ['两个时间点','应用启动时先读取配置并注入字段。用户访问时方法直接读取字段，普通 @Value 注入不会因为文件修改就自动刷新。'],
        ['例子前提','Spring Boot Web 项目已加载上述配置，没有其他来源覆盖这个键。控制器位于扫描范围内，使用默认单例和非懒加载设置。']
      ],
      file:'RoomController.java',nodes:[['配置文件','file'],['Spring','route'],['控制器','code'],['自习室页面','screen']],
      vars:[['limit','int','控制器的人数上限']],panel:['web','配置和输出',['名称','值']],
      lines:[
        ['@RestController','登记控制器','Spring 扫描到这个类并管理它的实例，接口方法的返回值会写到响应正文。','应用启动时，Spring 准备创建自习室控制器。',1,1,'创建控制器',...init],
        ['class RoomController {','定义控制器','class 后面给出类型名。左花括号内包含配置字段和查询方法。','一个控制器实例保存一份已注入的上限值，后面查询时直接使用。',2,2,'控制器类型',...init],
        ['    @Value("${room.limit}")','按名字取配置值','@Value 指定注入来源。美元符号和花括号组成占位符，里面的 room.limit 是完整配置键。','Spring 从已加载的配置中找到 room.limit=4，取出文字 4。',0,1,'读取配置 4',...init],
        ['    private int limit;','转换并保存为整数','private 声明类内部使用的字段。目标类型 int 告诉 Spring 要将配置值转换成整数。','Spring 构造控制器后注入字段，limit 现在为整数 4。访问接口时无需再次打开配置文件。',1,2,'limit = 4',...ready],
        ['    @GetMapping("/room/limit")','页面来查人数上限','这条映射在启动时登记。页面请求 GET /room/limit 时，Spring MVC 会找到下面的方法。','应用已经启动，自习室页面现在请求上限值。',3,1,'GET /room/limit',...ask],
        ['    public int capacity() {','执行无参数查询','public 是公开方法，int 是返回类型，空圆括号表示调用者无需提供人数。','Spring 调用 capacity()，控制器直接使用已有的配置。',1,2,'capacity()',...ask],
        ['        return limit;','返回配置的数字','表达式读取的是当前对象的字段，return 把整数交给 Spring 写入 HTTP 响应。','网页得到整数 4，可以显示“最多 4 人”。字段保留在控制器上，供下次请求读取。',1,3,'响应 4',...done],
        ['    }','结束查询方法','右花括号结束 capacity 的方法体。','方法结束后，属于控制器的字段 limit 仍然有效。',2,2,'方法结束',...done],
        ['}','结束控制器类','最外层花括号限定 RoomController 的定义范围。','控制器继续由 Spring 管理，用户下次访问仍能读取上限。',2,2,'类定义结束',...done]
      ],
      routes:{7:[[2,1,'交回 4',['上限 4','写响应','limit = 4','等结果'],['4'],init[2]],[1,3,'响应 4']]},
      path:[3,4,5,6,7],result:'room.limit 的值在启动时注入整数属性 limit。接口执行时直接读取 4 并返回，页面显示最多 4 人。',
      qa:['@Value 和 @ConfigurationProperties 怎么选？','单独读取少量配置可用 @Value。同一前缀下有一组相关配置时，可以用 @ConfigurationProperties 绑定到类型明确的配置对象，便于集中管理和校验。'],
      terms:{
        '@RestController':ann('注册自习室控制器，并将处理方法的结果写入响应体。'),RoomController:type('保存配置并提供人数上限查询的控制器。'),
        '@Value':ann('解析占位符的值，并把配置注入下方的 limit 字段。'),'"${room.limit}"':['Spring · 配置占位符','用 room.limit 这个键从配置环境取值。本例找到文字 4。'],
        limit:'控制器字段。Spring 按 int 类型转换后存入整数 4。','@GetMapping':ann('为查询人数上限登记 GET 路径 /room/limit。'),capacity:fn('无参数方法，返回已经注入的上限 4。')
      }
    });
  }
})();
