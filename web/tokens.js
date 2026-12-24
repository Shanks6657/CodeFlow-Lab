// 只解释这组短示例。分词保留缩进和空白，便于按原文复制。
(() => {
  const term = (kind, tag, tip) => ({kind, tag, tip});
  const punct = (tag, tip) => term('punct', tag, tip);
  const word = tip => term('key', 'Java 语法', tip);
  const type = tip => term('type', 'Java 标准库 · 类型', tip);
  const variable = tip => term('variable', '程序员命名 · 变量', tip);
  const method = tip => term('call', '程序员命名 · 方法', tip);
  const library = tip => term('call', 'Java 标准库 · 方法', tip);
  const spring = tip => term('attr', 'Spring · 注解', tip);
  const jdbc = tip => term('call', 'Spring JDBC · 方法', tip);
  const lettuce = tip => term('call', 'Lettuce · 客户端方法', tip);
  const rabbit = tip => term('call', 'RabbitMQ · 客户端方法', tip);
  const sql = tip => term('key', 'SQL 关键字', tip);
  const column = tip => term('variable', '数据库 · 列名', tip);
  const table = tip => term('type', '数据库 · 表名', tip);
  const string = tip => term('literal', 'Java 字符串', tip);
  const sqlString = tip => term('literal', 'Java 字符串 · SQL 片段', tip);

  const java = {
    public: word('访问修饰符，表示公开。其他代码能在类的可见范围内调用这个方法。'),
    private: word('限制外面直接访问 prices。调用方通过 price 方法取价格。'),
    final: word('prices 初始化后不能改为指向另一张表。表里的价格仍能增删。'),
    class: word('用 class 声明一个类，后面的 TicketController 是给这个类起的名字。'),
    record: word('声明用于保存数据的记录类。Java 会根据括号里列出的数据生成构造器和读取方法。'),
    String: type('Java 用 String 表示文字。放在方法名前说明返回文字，放在变量名前说明它保存文字。'),
    int: word('32 位有符号整数类型。放在变量名前约定它保存整数，放在方法名前约定返回整数。'),
    long: word('64 位有符号整数。这里保存消息投递时拿到的编号。'),
    byte: word('一个字节。这里和 [] 连在一起表示一串字节，用来传输编码后的消息正文。'),
    void: word('调用 order() 后没有值交给调用者。写数据库的操作依然会执行。'),
    new: word('根据后面给出的类型创建一个新对象，再把它交给当前表达式使用。'),
    try: word('圆括号里声明需要管理的资源。离开后面的代码块时，Java 自动调用资源的 close 方法。'),
    finally: word('try 中的工作结束后执行这里的清理步骤，出现普通异常也会进入。这里用来释放锁。'),
    if: word('先计算圆括号里的条件。条件为真，才执行紧接着的语句或代码块。'),
    System: type('Java 提供的系统工具类。通过它的 out 字段可以找到标准输出。'),
    out: term('variable', 'Java 标准库 · 静态字段', 'System 类保存的一条标准输出流。默认能在运行 Java 的控制台看到写给它的内容。'),
    println: library('把括号里的值写到标准输出，再换到下一行。'),
    Executors: type('Java 并发工具类，提供创建不同线程池的方法。'),
    newFixedThreadPool: library('创建一个固定大小的线程池。括号中的 2 表示最多两个线程同时执行任务，其余任务先排队。'),
    submit: library('把括号里的任务交给线程池，马上取得代表未来结果的 Future 对象。真正的结果通过 get() 读取。'),
    Map: type('按键查值的接口。这里用菜品编号这个键，找到单位为分的价格。'),
    ConcurrentHashMap: type('实现了 Map 的线程安全容器。多个线程可以共享这一张表，这里的缓存仅在当前 Java 进程中。'),
    computeIfAbsent: library('按 id 查值。缺值时原子地调用加载函数，结果非空才放入表中。这里同一个键的并发请求可以复用成功加载的价格。'),
    UUID: type('Java 表示通用唯一标识符的类。本例为这次加锁准备一个独特的持有者标识。'),
    randomUUID: library('创建一个随机 UUID 对象。图里用 A7 代替很长的真实编号。'),
    toString: library('将 UUID 对象转成字符串，方便存到 Redis 并在解锁时进行比较。'),
    equals: library('比较字符串内容。这里检查 Redis 返回的内容是否是 OK，表示锁已取得。'),
    getBytes: library('按指定的 UTF-8 编码，把“7 号出餐”转换成可通过消息通道传输的字节数组。'),
    UTF_8: term('variable', 'Java 标准库 · 常量', '从 StandardCharsets 引入的字符编码。发送和接收用同一种编码，才能把中文正确还原。'),
    '@RestController': spring('标记处理 HTTP 请求的控制器。Spring 会把处理方法的返回值写入响应体，这里返回票价文字。'),
    '@GetMapping': spring('把指定路径的 GET 请求交给下面的方法。由 Spring MVC 在收到相符请求时调用。'),
    '@PostMapping': spring('把指定路径的 POST 请求交给下面的方法。引号中写的是接收提交数据的地址路径。'),
    '@PathVariable': spring('从路径模板对应的位置取值。浏览器访问 /tickets/A 时，{show} 这一段给出 A。'),
    '@RequestParam': spring('读取请求参数。这里从网址中 ?count=3 取得文字 3，再根据 int 转成整数。'),
    '@RequestBody': spring('让 Spring 读取 HTTP 请求体。这里按 JSON 字段构造 Note 对象，再交给 save。'),
    '@Transactional': spring('从其他组件通过 Spring 代理调用 order 时，代理管理一笔数据库事务。两次插入使用同一个事务，正常返回后提交。'),
    HttpSession: term('type', 'Servlet · 会话接口', '服务器用这个对象保存同一次会话里的数据。Spring 根据当前请求取得会话，交给控制器参数 s。'),
    setAttribute: term('call', 'Servlet · 会话方法', '向会话写入一对键和值。这里让键 name 对应昵称“小林”。'),
    getAttribute: term('call', 'Servlet · 会话方法', '按键 name 读取会话中保存的值。返回类型是 Object，本例取到的是字符串“小林”。'),
    db: term('variable', '程序员命名 · Spring 对象', '变量名是自己取的，里面是 Spring 的 JdbcTemplate 对象。它帮 Java 绑定 SQL 参数、访问数据库和读取结果。'),
    RedisClient: term('type', 'Lettuce · 客户端类', 'Java 项目引入 Lettuce 库后提供的类。用它创建连接 Redis 服务的客户端。Redis 服务本身运行在另一个进程里。'),
    create: lettuce('RedisClient 的静态方法。根据地址创建 Java 客户端对象，实际建立网络连接要等到下一行 connect()。'),
    connect: lettuce('用已配置的地址向 Redis 建立连接，并把连接对象交给 conn。'),
    sync: lettuce('取得同步命令对象 r。通过它调用命令时，当前线程会等待这条命令的结果。'),
    r: term('variable', '程序员命名 · Lettuce 对象', 'Java 里的同步命令对象，名字 r 可以自己定。它把 Java 方法调用转换为发往 Redis 服务的命令。'),
    shutdown: lettuce('释放 Java 客户端 c 使用的线程等资源。Redis 服务仍能继续为其他客户端工作。'),
    setex: lettuce('一次调用中写入键、过期秒数和值。这里缓存书名“星空”，60 秒后该键会过期。'),
    SetArgs: term('type', 'Lettuce · 参数类型', '用于配置 Redis SET 命令的选项。这里要同时指定“只在键不存在时写入”和“5 秒后过期”。'),
    nx: lettuce('给这次 SET 加 NX 选项，只在锁键不存在时写入。此刻还在组装参数。'),
    ex: lettuce('给 SET 加 EX 选项，过期时长按秒计。锁成功写入后开始计算这 5 秒。'),
    eval: lettuce('向 Redis 发送 EVAL 命令，由服务器原子地执行指定 Lua 脚本。这里先核对锁的持有者，再决定是否删除锁。'),
    INTEGER: term('variable', 'Lettuce · 枚举常量', 'ScriptOutputType.INTEGER 表明 Lua 脚本返回整数，让客户端按整数接收 0 或 1。'),
    ch: term('variable', '程序员命名 · RabbitMQ 对象', '已打开的 RabbitMQ 通信通道。这里用同一个通道发布、取回并确认消息。'),
    basicPublish: rabbit('发布一条消息。依次给出交换机、路由键、消息属性和正文字节，本例把小票送到 kitchen。'),
    basicGet: rabbit('主动从指定队列取一条消息。这里关闭自动确认，处理完后由代码调用 basicAck。'),
    getBody: rabbit('从本次取回的消息中读取原始字节数组。下一步按 UTF-8 解码，得到“7 号出餐”。'),
    getEnvelope: rabbit('取得本次投递的附加信息。确认消息时要找的投递编号也在这里。'),
    getDeliveryTag: rabbit('取得这一次投递在当前通道里的编号，用来准确指认要确认的消息。'),
    basicAck: rabbit('通知 RabbitMQ 这次投递已经处理完。第一个参数选择投递编号，第二个参数 false 只确认这一条。')
  };

  // 同名的 get 可能向 Redis 查值，也可能等线程池任务结束。
  const local = {
    get: {
      TicketController: term('type','程序员命名 · 类','票价控制器的类名。浏览器按 /tickets/... 请求它里面的方法。'),
      quote: method('自己定义的算价方法。它接收场次和张数，再把拼好的票价文字返回给 Spring。'),
      show: variable('场次参数。本次网址里的 A 会保存在这里，拼接结果时仍然是 A。'),
      count: variable('quote 收到的票数。来自 ?count=3，调用 calculate 时把这个整数 3 传过去。'),
      total: variable('quote 的局部变量，单位是元。它接住 calculate 返回的 60，再用于拼接文字。'),
      private: word('calculate 是类内使用的辅助方法。这里的 quote 能直接调用它。'),
      n: variable('calculate 自己的参数名。调用时复制 count 的值 3 给 n，用它乘以票价 20。'),
      '"show"': string('这里指定从路径模板的 {show} 位置取值。show 是模板中的名字，这次取出的实际值为 A。'),
      '"count"': string('查询参数的名字。Spring 按照这个名字找到网址中 count 后面的 3。'),
      '"/tickets/{show}"': string('请求路径模板。/tickets/ 固定，{show} 是会随请求变化的一段。本次 /tickets/A 中 A 就是场次。'),
      '"场共"': string('固定显示的两个字，放在场次 A 和价格 60 中间。'),
      '"元"': string('放在 60 后面的金额单位。双引号只标明文字边界，网页上看不到引号。')
    },
    post: {
      Note: term('type', '程序员命名 · 记录类', '这里定义的数据类型。一份 Note 只包含一段 text 文字。'),
      note: variable('本次请求产生的 Note 对象。它包含字段 text 的值“明天见”。'),
      save: method('留言方法的名字。收到 POST /notes 时 Spring 将准备好的 Note 对象传给它。'),
      '"/notes"': string('留言发布接口的路径。POST /notes 请求会找到下方的 save 方法。'),
      '"INSERT INTO note(body) VALUES(?)"': sqlString('把一条留言插进 note 表的 body 列。问号为文字预留位置，update 的下一个参数 text 提供实际值“明天见”。'),
      '"已保存"': string('插入完成后返回网页的提示文字。数据库里实际保存的内容是“明天见”。'),
      update: jdbc('执行一条写入 SQL，把 text 绑定到问号处。这里新增了一行，因此返回影响行数 1。')
    },
    auth: {
      '"/welcome"': string('本例中登录成功后登记昵称的路径。和前面的 POST 一起确定接收请求的方法。'),
      '"/me"': string('个人页面的查询路径。访问它时，浏览器会带回符合规则的会话 Cookie。'),
      welcome: method('本例负责保存已经确认的昵称。真实身份校验假定已经完成。'),
      me: method('根据传入的会话读取上次保存的昵称，返回问候文字。'),
      s: variable('当前请求取得的 HttpSession 对象。两次请求能够关联，靠的是浏览器带回的会话编号 S7。'),
      name: variable('me 方法内的局部变量。保存按键取回的字符串“小林”，用来拼问候语。'),
      '"name"': string('会话里存取昵称的键。写入和读取使用同一个键，才能找到同一项内容。'),
      '"小林"': string('本次登录者的昵称。它作为值存进服务器的会话，键叫 name。'),
      '"已登录"': string('第一次请求返回的正文。会话编号 S7 由 Web 容器放在响应头的 Cookie 中。'),
      '"你好，"': string('问候语的固定部分，后面拼上 name 的内容“小林”。')
    },
    pool: {
      pool: variable('这个线程池最多安排两个线程并行工作。饭钱、汤钱各提交一个任务。'),
      a: variable('第一个任务的 Future 对象。稍后调用 a.get() 拿到饭钱 24。'),
      b: variable('第二个任务的 Future 对象。稍后调用 b.get() 拿到汤钱 12。'),
      rice: variable('已取回的饭钱合计，3 份乘以单价 8 元，结果 24。'),
      soup: variable('已取回的汤钱合计，2 份乘以单价 6 元，结果 12。')
    },
    race: {
      sql: variable('把两段 SQL 拼成的一条扣库存命令。甲、乙各执行一次，数据库每次都要检查当前余量。'),
      '"UPDATE dish SET qty = qty - 1 "': sqlString('准备在 dish 表中把库存 qty 减 1。末尾留一个空格，拼上下一段 WHERE 时两个词才能分开。'),
      '"WHERE id = ? AND qty > 0"': sqlString('只修改指定菜品且库存仍大于 0 的行。问号用 db.update 的第二个参数 1 替换。'),
      pool: variable('事先创建好的线程池。甲和乙提交不同任务，两个线程都有机会发起库存更新。'),
      a: variable('甲任务的 Future。本次推演中甲先扣到最后一份，a.get() 得到影响行数 1。'),
      b: variable('乙任务的 Future。本次乙检查时已经没库存，b.get() 得到影响行数 0。'),
      total: variable('把两次 SQL 的影响行数相加。1 + 0 = 1 表示共成功扣减一份。'),
      update: jdbc('用参数 1 指定菜品编号，执行带库存条件的 UPDATE。返回值是数据库实际修改的行数。')
    },
    hot: {
      price: method('输入菜品编号，返回菜品单价，单位是分。需要时会去数据库加载一次。'),
      prices: variable('共享的内存缓存，以菜品编号为键，以价格为值。加载后表里会有 1 对应 800。'),
      id: variable('方法收到的菜品编号。本次是整数 1，也是要在 Map 中寻找的键。'),
      key: variable('箭头函数的参数，由 computeIfAbsent 传入缺失的键。本例 key 是 1，会绑定到 SQL 的问号。'),
      value: variable('computeIfAbsent 返回的价格会被拆箱成 int，存进 value，结果为 800 分。'),
      queryForObject: jdbc('执行查询并把唯一的一行一列映射成 Integer。参数依次为 SQL、返回类型和编号 1。'),
      '"SELECT cents FROM dish WHERE id=?"': sqlString('在 dish 表按 id 查询一列 cents。稍后传入的 key 为 1，这条记录的价格是 800 分。'),
      class: word('Integer.class 是表示 Integer 类型的 Class 对象。传给 Spring，告诉它应将 SQL 结果读取成哪种 Java 类型。')
    },
    cache: {
      c: variable('RedisClient 的实例。它记住本机 Redis 的地址，并负责创建连接和管理客户端资源。'),
      conn: variable('Lettuce 建立的连接对象。后面的 SET 和 GET 会通过它往返于 Java 和 Redis 之间。'),
      spot: variable('接收读到的车位号，值为字符串 B12。之后可直接打印它。'),
      '"redis://127.0.0.1"': string('redis:// 表示 Redis 连接，127.0.0.1 是本机。这里省略端口，Lettuce 默认连接 6379。'),
      '"car:7"': string('自己约定的键名，表示 7 号车。冒号是键名的一部分，Redis 按完整字符串查找。'),
      '"B12"': string('7 号车所在的车位。这个值会保存在 Redis 的键 car:7 下。'),
      set: lettuce('告诉客户端发出 SET car:7 B12。Redis 写入这对键值，成功时返回 OK。'),
      get: lettuce('告诉客户端发出 GET car:7。Redis 查到 B12，客户端把这个字符串交给 Java。')
    },
    aside: {
      s: variable('保存当前查到的书名。首次缓存未命中时为 null，从图书表查到后为“星空”。'),
      books: variable('已注入的图书仓储对象。Java 通过它从存放原始记录的数据库查书。'),
      get: lettuce('向 Redis 查询键 book:3。第一次没有这份缓存，Java 在这里收到 null。'),
      setex: lettuce('发送 SETEX，把书名“星空”写入 book:3，再给这份缓存设置 60 秒有效期。'),
      '"book:3"': string('代表 3 号书的缓存键。先用它查缓存，查库后再用同一个键保存书名。')
    },
    lease: {
      key: variable('锁的名字。所有争用这份菜单的进程都要约定使用同一个 Redis 键 lock:menu。'),
      id: variable('本次加锁的唯一标识，图中写作 A7。释放时比较它，防止删到别人的锁。'),
      args: variable('这次 SET 命令使用的配置，组合了 NX 和 EX 5 两项。'),
      '"lock:menu"': string('大家共同约定的菜单锁键名。键里保存的是持有者编号。'),
      '"OK"': string('Redis 成功写入键后发回的确认文字。这里用它判断本次加锁是否成功。'),
      set: lettuce('一次发出 SET lock:menu A7 NX EX 5。Redis 只在键不存在时写入，并在同一次命令中设好过期时间。'),
      try: word('包住拿到锁后要执行的业务。执行完菜单重建，接着进入 finally 清理资源。'),
      rebuildMenu: method('示例假定已经写好的菜单重建方法。它在拿到锁后运行，本次用时 1 秒。'),
      lua: variable('保存下面几行 Lua 脚本的 Java 字符串。到 r.eval 调用时才交给 Redis 执行。')
    },
    mq: {
      q: variable('队列名 kitchen。发送时它是默认交换机的路由键，接收时它是取消息的队列名。'),
      data: variable('消息正文“7 号出餐”经过 UTF-8 编码得到的字节数组。'),
      msg: variable('从队列里取出的消息对象。里面包含正文和本次投递的信息。'),
      text: variable('把消息正文从字节解码为 Java 字符串，text 里是“7 号出餐”。'),
      tag: variable('当前通道里这次投递的编号。后面用它确认已处理的消息，和小票号 7 分开使用。'),
      '"kitchen"': string('专门接收出餐消息的队列名。这里假定 RabbitMQ 已有这个队列。'),
      '"7 号出餐"': string('准备交给厨房的消息正文。接下来用 getBytes 将它转换成字节。'),
      '""': string('两个引号之间没有字符，表示空字符串。在 basicPublish 的第一个参数位置，它选中 RabbitMQ 默认交换机。')
    },
    outbox: {
      order: method('创建小票和待发事件。外部组件通过 Spring 代理调用它，两个写入由同一笔事务管理。'),
      update: jdbc('执行一次 INSERT，将后面的参数按顺序绑定到问号。这里的两次调用共用同一笔数据库事务。'),
      '"INSERT INTO ticket(id,buyer)"': sqlString('向小票表 ticket 插入一行。第一个字段 id 是小票号，第二个字段 buyer 是买家编号。'),
      '" VALUES (?,?)"': sqlString('两个问号依次绑定 7 和 42，形成小票 7 对应买家 42 的一行。开头空格用于把 SQL 片段隔开。'),
      '"INSERT INTO outbox"': sqlString('准备把一笔待投递事件写进本地发件箱表 outbox。这一步只操作数据库。'),
      '" (event_id,payload,sent)"': sqlString('依次列出发件箱表的事件编号、消息内容、是否已发送三个字段。'),
      '" VALUES (?,?,FALSE)"': sqlString('两个问号绑定事件编号 70 与内容“小票7”。FALSE 是写在 SQL 里的固定值，表示尚未发送。'),
      '"小票7"': string('保存在 payload 字段的通知内容。后续投递程序从发件箱读出它，再发往消息队列。')
    }
  };

  const sqlWords = {
    CREATE: sql('和 TABLE 连起来，表示新建一张表，下面给出表名和各列的要求。'),
    TABLE: sql('本次创建的对象是一张数据表，名字叫 book。'),
    INT: sql('这个字段保存整数。示例里用 2、7、9 给三本书编号。'),
    PRIMARY: sql('与 KEY 合写，指定 id 作为每一行的唯一标识。主键不能重复，也不能为空。'),
    KEY: sql('PRIMARY KEY 表示主键。InnoDB 按主键在索引里组织完整的行。'),
    title: column('保存书名的列。SELECT 后面写 title，表示结果只需要书名这一列。'),
    VARCHAR: sql('可变长度文字。括号里的 40 是允许的最大字符数，短书名也能存。'),
    ENGINE: sql('建表选项，用来指定由哪个存储引擎管理这张表的数据和索引。'),
    InnoDB: term('type', 'MySQL · 存储引擎', '真正负责存取数据的组件。这里它按主键组织记录，可用编号 7 定位目标书。'),
    INSERT: sql('给表添加新行。这里一条语句一次插入三本书。'),
    INTO: sql('指出要把这些行写进哪张表，后面紧跟 book。'),
    VALUES: sql('列出新行的实际数据。每对圆括号是一行，里面先放编号，再放书名。'),
    wallet: table('保存每个账户积分的表。每个 id 对应一行，pts 是这个账户的积分数。'),
    pts: column('账户的积分数。等号左边指要写入的列，右边参与计算的是这一行原有的积分。'),
    left_count: column('书的剩余可借数量。取出后检查是否大于 0，满足条件才能减 1。'),
    START: sql('和 TRANSACTION 一起使用，让当前连接开始一笔新事务。'),
    TRANSACTION: sql('事务把后面的多步数据库操作放在一起，到提交或回滚时结束。'),
    SET: sql('指出要写哪个字段，以及新值怎样计算。WHERE 再决定修改哪些记录。'),
    FROM: sql('指定查询的数据来源，后面紧跟要读的表名。'),
    WHERE: sql('只选择后面条件为真的行。这里先按 id 筛选要操作的记录。'),
    ORDER: sql('和 BY 一起规定查询结果的排列顺序，让两次查询都先显示账户 1。'),
    BY: sql('指定按哪一列排序。这里按 id 排，省略排序方向时默认从小到大。'),
    ROLLBACK: sql('撤销当前事务内两次积分修改并结束事务，账户积分恢复成 10 和 0。'),
    FOR: sql('和 UPDATE 合用，表示本次查到的记录接下来可能要改，读取时就申请排他锁。'),
    AND: sql('左边的编号等于 3 和右边的余量大于 0 必须同时满足，才能更新。'),
    COMMIT: sql('提交事务内的借书修改，结束这笔事务并释放持有的记录锁。'),
    '-': punct('SQL · 减法', '用该行原来的数减去右边的数量，再由 SET 写回这一行。'),
    '+': punct('SQL · 加法', '在账户 2 原有的 0 积分上加 3，本次事务里变为 3。'),
    '>': punct('SQL · 大于', '只有剩余可借数量严格大于 0，才允许扣减。'),
    ';': punct('SQL · 语句结束', '这条 SQL 到这里写完。事务可以包含多条以分号结束的 SQL。')
  };

  const sqlNumbers = {
    index: {40:'书名最多容纳 40 个字符。',2:'“山海经”的主键编号。',7:'“海底两万里”的主键编号。',9:'“西游记”的主键编号。'},
    tx: {1:'转出积分的账户编号。',2:'收到积分的账户编号。',3:'本次转移的积分数，转出和转入两边都使用 3。'},
    rowlock: {3:'本次需要锁定并更新的图书编号。',1:'一次借走一本，库存因此减少 1。',0:'库存下限，只有高于这个值才能借出。'}
  };

  function sqlToken(id, n, s, prev) {
    if (s === 'book') return table(id === 'index' ? '自定义的图书表名，每行存放编号 id 和书名 title。' : '图书库存表。这里按主键找到 3 号书的那一行。');
    if (s === 'id') return column(id === 'tx' ? '账户编号，用它区分转出的账户 1 和收到积分的账户 2。' : '标识图书的主键列，可按编号唯一找到一本书的记录。');
    if (s === 'SELECT') return sql(id === 'index' ? '选择要读取的字段，这次查询只取书名 title。' : id === 'rowlock' ? '读取图书的剩余数量。后面的 FOR UPDATE 让这次读取同时申请锁。' : n === 4 ? '查看本事务修改后的账户编号和积分。此时能看到 7、3。' : '再次查看账户和积分。这次回滚已完成，看到的是 10、0。');
    if (s === 'UPDATE') return sql(prev === 'FOR' ? 'FOR UPDATE 会锁住查到的记录。这次 SELECT 本身不改余量。' : '修改已有记录。跟在后面的是表名，SET 指出要改的字段。');
    if (s === '=') return punct('SQL · 等号', prev === 'ENGINE' ? '把存储引擎选为 InnoDB。' : prev === 'id' ? '比较 id 和右侧的编号，只选出编号相等的那一行。' : '将右侧算出的新值写入左侧指定的列。');
    if (s === '(' || s === ')') return punct('SQL · 圆括号', n === 3 ? '这对括号给 VARCHAR 指定最大字符数 40。' : n === 6 ? '把同一本书的编号和书名包成一行数据。' : '这一对括号从第 1 行到第 4 行，包住 book 表的所有列定义。');
    if (s === ',') return punct('SQL · 分隔符', id === 'tx' ? '查询结果中同时列出账户编号和积分。' : n === 2 ? '分开 id 和 title 的两个字段定义。' : prev === ')' ? '前一本书的数据写完，下一对括号开始另一本书。' : '分隔同一行的编号和书名。');
    if (s.startsWith("'")) return term('literal', 'SQL · 字符串', '单引号中的书名“' + s.slice(1,-1) + '”写入 title 列，引号本身不会存进去。');
    if (sqlNumbers[id][s]) return term('number', 'SQL · 整数', sqlNumbers[id][s]);
    return sqlWords[s];
  }

  const lua = tip => term('key', 'Lua 语法', tip);
  const luaWords = {
    local: lua('在脚本内部声明局部变量 v，这个名字只在脚本运行期间使用。'),
    v: term('variable', '程序员命名 · Lua 变量', '暂存 Redis 查到的当前持有者编号。这里取到 A7，后面要和本次请求的编号比较。'),
    '=': punct('Lua · 赋值', '先执行右边的 GET，再让变量 v 保存查到的持有者编号。'),
    redis: term('variable', 'Redis · 内置对象', 'Redis 运行脚本时提供的对象。脚本通过它直接在服务器中调用命令。'),
    '.': punct('Lua · 字段访问', '在 redis 对象上找到名为 call 的函数。'),
    "'get'": term('literal', 'Redis · 命令名', '读取 lock:menu 当前保存的持有者编号。'),
    "'del'": term('literal', 'Redis · 命令名', '删除已核对持有者的锁键。这里删除一个键，结果是整数 1。'),
    KEYS: term('variable', 'Redis · 脚本键列表', '由 Java 调用 eval 时传入的键名列表。这里只有 lock:menu 一个键。'),
    ARGV: term('variable', 'Redis · 脚本参数列表', 'eval 在键名数组后传入的普通参数列表，第一项是本次加锁的编号 A7。'),
    if: lua('只有接下来的比较成立，才执行 then 到 end 之间的删除命令。'),
    '==': punct('Lua · 相等判断', '比较 Redis 里读到的编号和请求释放锁的编号。这里两边都是 A7，比较成立。'),
    then: lua('条件成立后从这里进入删除操作，直到遇到对应的 end。'),
    end: lua('结束 if 代码块。上面如果已 return，后面的 return 0 就不会再执行。'),
    '0': term('number', 'Lua · 整数', '表示没有删除任何键。只有持有者核对未通过才会返回这个数字。'),
    ',': punct('Lua · 分隔符', '分隔命令名和要操作的键名。')
  };

  function luaToken(n, s) {
    if (s === 'call') return term('call', 'Redis · Lua 函数', n === 7 ? '让 Redis 直接执行 GET lock:menu，结果交给变量 v。' : '让 Redis 执行 DEL lock:menu，结果是删掉的键数。');
    if (s === 'return') return lua(n === 9 ? '把删除的键数交回调用者并结束脚本。这里的结果为 1。' : '如果上面的删除没有执行，脚本在这里返回 0。');
    if (s === '(' || s === ')') return punct('Lua · 调用参数', '这里把命令名和操作的键传给 redis.call 执行。');
    if (s === '[' || s === ']') return punct('Lua · 下标', '用方括号里的序号从列表取出一项，这里取第一项。');
    if (s === '1') return term('number', 'Lua · 下标', n === 8 ? 'ARGV 的第一项是持有者编号 A7。Redis 脚本参数从 1 开始编号。' : 'KEYS 的第一项是锁名 lock:menu。Redis 脚本的键从 1 开始编号。');
    return luaWords[s];
  }

  const returns = {
    get: '将拼成的“A场共60元”交给 Spring，作为这次请求的响应正文。',
    post: '结束 save，向 Spring 交回“已保存”这段文字。',
    auth: '将问候文字“你好，小林”交给 Spring，返回个人页面。',
    aside: '把查到的书名“星空”交给调用 title 的代码。',
    hot: '结束 price 方法，向请求方返回 800 分。',
    lease: '这里是无返回值方法。只有加锁未成功时才会提前结束，不执行后面的菜单重建。'
  };
  const inferred = {
    pool:'ExecutorService 类型的线程池', a:'Future<Integer> 类型的第一个任务结果对象',
    b:'Future<Integer> 类型的第二个任务结果对象', c:'RedisClient 类型的客户端',
    conn:'连接 Redis 的 StatefulRedisConnection 对象', r:'同步发出命令的 RedisCommands 对象',
    args:'SetArgs 类型的写入选项', msg:'GetResponse 类型的消息对象'
  };
  const numbers = {
    get: {20:'每张票单价 20 元。乘以 n 指定的 3 张，得到 60 元。'},
    race: {1:'传给 SQL 问号的菜品编号 1。SQL 字符串里的减 1 才是扣减数量。'},
    pool: {3:'购买 3 份饭。',8:'每份饭 8 元。',2:'购买 2 份汤。',6:'每份汤 6 元。'},
    aside: {3:'要查的书的编号，与缓存键 book:3 对应。',60:'缓存有效期 60 秒，计时从 Redis 写入这个值开始。'},
    lease: {5:'锁的有效期为 5 秒。到期后 Redis 会让这个键失效。'},
    outbox: {7:'这张小票的编号，绑定第一个问号。',42:'购买者编号，绑定小票的 buyer 列。',70:'待发送事件的编号，用于识别同一条消息。'}
  };
  function javaToken(id, n, s, prev, next) {
    if (s === 'var') return word('让编译器根据右侧的表达式推断变量类型。这里推断出的是 ' + inferred[next] + '。');
    if (s === 'return') {
      if (id === 'get' && n === 11) return word('把 20 × 3 的整数结果 60 交回调用处，接下来 total 接住它。');
      if (id === 'auth' && n === 4) return word('结束 welcome，交回第一条响应正文“已登录”。');
      if (id === 'hot' && n === 5) return word('把查到的 Integer 值 800 交给 computeIfAbsent，它会把值放进缓存。');
      return word(returns[id]);
    }
    if (s === 'calculate') return method(prev === 'int' ? '在这里定义类内的算价方法。接收整数 n，返回计算后的总价。' : '调用下方定义的算价方法，把 count 的值 3 传给 n。等它返回 60，再赋给 total。');
    if (s === 'get' && (id === 'pool' || id === 'race')) {
      const value = id === 'pool' ? (prev === 'a' ? '饭钱 24 元' : '汤钱 12 元') : (prev === 'a' ? '甲的影响行数 1' : '乙的影响行数 0');
      return library('调用 Future.get() 取得任务结果。如果任务还没完成就等待。本次取到' + value + '。');
    }
    if (s === 'text' && id === 'post') {
      if (n === 1) return term('variable', '程序员命名 · 记录组件', '声明 Note 里的文字项 text，与提交的 JSON 字段同名。Java 会生成同名读取方法。');
      if (prev === '.') return term('call', 'Java 自动生成 · 读取方法', '调用记录类自动生成的 text()，从 note 中取出“明天见”。');
      return variable('save 方法里的局部变量，保存从 note 取出的“明天见”，供后面的 SQL 使用。');
    }
    if (s === 'title') return method(prev === '.' ? '调用图书仓储的查询方法，从数据库读取 3 号书的书名“星空”。' : '外层方法名。调用它会先查缓存，最后返回书名。');
    if (s === 'Integer') return type(n === 7 ? 'Java 的整数包装类。加上 .class 就能把这个类型作为参数传给 JDBC。' : prev === '<' ? 'Map 的键类型。泛型位置用整数包装类 Integer，这里表示菜品编号。' : 'Map 的值类型。价格以整数分保存，这里用 Integer 表示。');
    if (s === 'String' && prev === '(' && id === 'auth') return type('括号里的 String 指定强制类型转换。这里把会话取出的 Object 当成字符串“小林”来用。');
    if (s === 'String' && prev === 'new' && id === 'mq') return type('调用字符串构造器，将消息字节按 UTF-8 解码，得到“7 号出餐”。');
    if (s === 'String' && next === '[') return type('指定这个数组的每个元素都是字符串，里面只放一个锁键名。');
    if (s === 'false') return word(n === 4 ? '关闭自动确认。取到消息后，由程序决定何时确认。' : 'basicAck 的第二个参数设为 false，只确认 tag 指向的这一次投递。');
    if (s === 'null') return word(id === 'aside' ? '表示本次读取没有得到缓存值，该去图书表查询。' : n === 3 ? '消息属性参数留空，这次没有设置额外的属性。' : '表示没有消息对象。这里通过 != 检查确实取到了消息。');
    if (s === '"""') return punct('Java · 文本块', n === 6 ? '从下一行开始，Java 把多行 Lua 代码当成一段字符串保存。' : '这段 Lua 字符串到此结束，后面的分号属于 Java 语句。');
    if (/^\d+$/.test(s)) return term('number', 'Java · 整数', id === 'pool' && n === 1 ? '这个池最多同时用 2 个工作线程执行任务。' : numbers[id]?.[s]);
    if (Object.hasOwn(local[id], s)) return local[id][s];
    if (Object.hasOwn(java, s)) return java[s];
  }

  const parens = {
    quote:'定义 quote 的两个参数，依次接收场次和张数。',
    calculate:'这里把票数传给 calculate 的参数 n。',
    Note:'列出记录类包含的数据项。这里仅含一个 String 类型的 text。',
    save:'给 save 声明一个接收请求体的参数 note。',
    welcome:'列出 welcome 的参数，Spring 调用时传入当前会话。',
    me:'列出 me 的参数，Spring 调用时传入当前会话。',
    price:'声明 price 的入口参数，调用方需要传一个整数编号。',
    if:'先算出这里的条件是真还是假，再决定是否执行后面的代码。',
    try:'列出由 Java 自动关闭的资源，作用范围是后面的代码块。',
    cast:'括号里指定转换目标为 String，让 Java 按字符串使用右边取出的对象。',
    lambda:'这一对空括号表示交给线程池的任务不需要调用方提供参数。',
    order:'这次方法定义不需要传入任何参数。',
    submit:'把箭头表示的整段工作交给线程池，任务在工作线程中执行。',
    computeIfAbsent:'第一个参数给出查找的键，第二个参数给出缺值时怎样加载。',
    queryForObject:'这里依次提供查询 SQL、目标 Java 类型和替换问号的编号。',
    eval:'依次传入脚本、返回类型、键名数组和持有者编号。',
    ConcurrentHashMap:'调用无参数构造器，创建一张空的线程安全映射表。',
    SetArgs:'调用无参数构造器创建参数对象，后面的 nx 和 ex 会继续设置它。',
    String:'构造字符串需要两项信息，即消息的字节数组和解码时使用的字符编码。',
    setAttribute:'先写入会话中的键名 name，再给出要保存的值“小林”。',
    getAttribute:'向会话传入键名 name，按它找到对应的值“小林”。',
    newFixedThreadPool:'这里传入线程池的工作线程数量 2。',
    basicPublish:'括号里依次给出交换机、路由键、消息属性、消息的字节数组。',
    basicAck:'第一个参数指定要确认的投递，第二个参数决定要不要同时确认之前的投递。',
    basicGet:'第一个参数选择队列，第二个参数决定是否自动确认。',
    getBytes:'这里用参数指定编码方式 UTF-8。',
    create:'这里用参数指定 Redis 服务所在的地址。',
    setex:'按顺序传入缓存键名、有效秒数、书名。',
    ex:'在这里指定锁的过期时间，单位是秒。',
    equals:'拿括号内的 Redis 命令结果与前面的字符串 OK 比较。'
  };
  function delimiters(id, n, s, prev, next, stack) {
    if (s === '(' || s === ')') {
      let owner = prev;
      if (s === '(') {
        if (prev === '>' && id === 'hot') owner = 'ConcurrentHashMap';
        if (id === 'auth' && next === 'String') owner = 'cast';
        if (prev === '(' && next === ')') owner = 'lambda';
        stack.push({owner, empty:next === ')'});
      }
      const top = stack.at(-1);
      if (s === ')') {
        owner = stack.pop()?.owner || ({get:'quote',hot:n === 7 ? 'queryForObject' : 'computeIfAbsent',race:'submit',post:'update',outbox:'update'})[id];
      }
      let tip = Object.hasOwn(parens, owner) ? parens[owner] : '';
      if (owner === 'get') tip = id === 'pool' || id === 'race' ? '空括号表示等待结果时不传参数。要等的任务由点号左边的 Future 指定。' : '括号里传入要从 Redis 查找的键名。';
      if (owner === 'set') tip = id === 'lease' ? '依次传入锁名、持有者编号和写入选项。' : '先传入车的键名 car:7，再传入车位 B12。';
      if (owner === 'update') tip = '先传入一条 SQL，再依次给出 SQL 中各个问号对应的实际值。';
      if (owner === 'calculate' && n === 10) tip = '声明 calculate 的形参 n，等待调用方传来票数。';
      if (owner === 'title' && n === 1) tip = '这次定义的 title 不需要调用方传入参数。';
      if (owner?.startsWith('@')) tip = '给 ' + owner + ' 提供配置值，Spring 会据此匹配请求或提取参数。';
      return punct('Java · 圆括号', tip || (top?.empty ? '调用 ' + owner + '，这次调用不需要传入参数。' : '这里列出调用 ' + owner + ' 时传入的参数。'));
    }
    if (s === '[' || s === ']') return punct('Java · 数组', id === 'mq' ? 'byte[] 表示按顺序存放的一组字节，用来传递消息正文。' : 'String[] 指定键名列表的类型是字符串数组。');
    if (s === '<' || s === '>') return punct('Java · 泛型', n === 1 ? '尖括号依次指定 Map 的键和值的类型，都是 Integer。' : '空的 <> 让编译器从 prices 的声明推断键和值的类型。');
    if (s === '{' || s === '}') {
      if (id === 'lease' && n === 11) return punct('Java · 数组初始化', '把 key 的值放进新数组，供 Lua 在 KEYS[1] 读取。');
      if (id === 'post' && n === 1) return punct('Java · 记录类', '这一对空花括号表示没有手写额外方法，构造器和 text() 由 Java 生成。');
      const scope = id === 'get' && (n === 2 || n === 13) ? '控制器类' :
        id === 'hot' && (n === 4 || n === 8) ? '缓存缺值时的加载函数' :
        id === 'lease' ? (prev === 'finally' || n === 12 ? '释放锁的 finally 代码块' : '重建菜单的 try 代码块') :
        id === 'pool' || id === 'cache' ? '自动管理资源的 try 代码块' :
        id === 'aside' && (n === 3 || n === 6) || id === 'mq' ? '条件成立时执行的代码块' : '方法体';
      return punct('Java · 花括号', '这里标出' + scope + '的' + (s === '{' ? '开始' : '结束') + '位置。');
    }
    if (s === ';') return punct('Java · 分号', '这条 Java 语句在这里结束。一条语句可以跨好几行。');
    if (s === ',') return punct('Java · 分隔符', id === 'hot' && n === 1 ? '分隔 Map 的键类型和对应的值类型。' : id === 'get' ? '分隔方法的两个参数，前面是场次，后面是张数。' : '前一个参数到此为止，后面接同一次调用的下一个参数。');
    if (s === '.') return punct('Java · 成员访问', next === 'class' ? '跟在类型名后接 class，取得表示该类型的 Class 对象。' : '从' + (prev === ')' ? '上一次调用的结果' : prev) + '访问名为 ' + next + ' 的成员。');
    if (s === '=') return punct('Java · 赋值', '先求出等号右边的值，再把结果放到左边的 ' + prev + ' 中。');
    if (s === '->') return punct('Java · Lambda 表达式', id === 'hot' ? '左边的 key 接收缺失的键。右侧代码负责根据这个键查出价格。' : '左边的空括号表示没有参数，右边是线程池稍后要执行的任务。');
    if (s === '!') return punct('Java · 取反', '把 equals 比较的结果反过来。加锁成功时判断结果变为假，跳过提前返回。');
    if (s === '!=') return punct('Java · 不相等', '确认 msg 不为空，表示取到了可以处理的消息。');
    if (s === '==') return punct('Java · 相等判断', '检查 s 是否为空引用，判断这次是否没读到缓存。');
    if (s === '*') return punct('Java · 乘法', id === 'get' ? '把每张票 20 元乘以票数 n，得到 60 元。' : '用份数乘以单价，算出这项的小计。');
    if (s === '+') {
      if (id === 'pool' || (id === 'race' && n === 7)) return punct('Java · 整数加法', id === 'pool' ? '把饭钱 24 和汤钱 12 相加，得到 36 元。' : '把两次修改的行数 1 和 0 相加，得到成功次数 1。');
      return punct('Java · 字符串拼接', id === 'get' ? '连接两边的内容，逐段拼成“A场共60元”。整数 total 参与拼接时转成文字。' : id === 'auth' ? '把“你好，”和“小林”连成完整问候语。' : '把分行写的 SQL 字符串连成一条完整的 SQL。');
    }
  }

  window.lexLine = function lexLine(id, n, code) {
    const parts = code.match(/\s+|"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@\w+|[a-zA-Z_]\w*|\d+|==|!=|->|./gu) || [];
    const tokens = parts.filter(s => s.trim());
    const stack = [];
    let i = 0;
    return parts.map(s => {
      if (!s.trim()) return {s};
      const next = tokens[i + 1];
      let prev = tokens[i - 1];
      if (s === 'get' && prev === '.' && (id === 'race' || id === 'pool')) prev = tokens[i - 2];
      i++;
      let info;
      if (Object.hasOwn(sqlNumbers, id)) info = sqlToken(id, n, s, prev);
      else if (id === 'lease' && n >= 7 && n <= 10 && s !== '"""' && s !== ';') info = luaToken(n, s);
      else info = javaToken(id, n, s, prev, next) || delimiters(id, n, s, prev, next, stack);
      return {s, ...info};
    });
  };
})();
