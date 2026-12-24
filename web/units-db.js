(() => {
  const db = ['Spring JDBC · 对象', '这里的 db 是已经连好数据源的 JdbcTemplate。它把 Java 交来的 SQL 和参数交给 JDBC 驱动执行。'];
  const rs = ['JDBC · 结果集', 'ResultSet 代表本次查询的结果。游标指向当前正在读的行，取列时读的就是这一行。'];
  const getString = ['JDBC · 取列方法', '按列名取出当前行中的文字。参数是数据库返回的列标签，调用结果是 Java String。'];
  const book = ['7', '海底两万里'];
  const petSql = '按编号查名字';
  const prepared = [petSql, '已绑定 7', null, null];
  const current = [petSql, '已绑定 7', '第 1 行', null];
  const named = [...current.slice(0, 3), '豆包'];

  window.unit({
    module:'db', id:'jdbc', name:'JDBC 参数绑定',
    title:'输入宠物编号 7，Java 怎样查出它叫豆包？',
    summary:'JDBC 是 Java 提供的一组数据库接口。程序把 SQL 和编号分别交给驱动，驱动向 MySQL 查询，程序再从结果中读出名字。',
    concept:[
      ['谁在通信','Java 调用 JDBC 接口。MySQL 驱动实现这些接口，负责和数据库通信。conn 是已经打开的一条连接。'],
      ['为什么留一个问号','表名和查询条件写在固定 SQL 里。问号只留给编号这个值。setInt 告诉驱动，第一处空位对应整数 7。'],
      ['从哪里运行','把片段放在声明 throws SQLException 的 Java 17 方法里。已装 MySQL 驱动，调用方管理 conn。pet 表以 id 为主键，7 号这一行的 name 是豆包。']
    ],
    file:'PetLookup.java',
    nodes:[['Java 方法','code'],['预编译语句','file'],['宠物表','db'],['结果集','layers']],
    vars:[['sql','String','查询模板'],['p','PreparedStatement','带参数的语句'],['rs','ResultSet','游标位置'],['name','String','宠物名']],
    panel:['db','本次查询返回的列',['name']],
    lines:[
      ['String sql = "SELECT name FROM pet WHERE id = ?";','先写查询模板',
        'String 保存文字。SELECT name 只取名字，FROM pet 指定宠物表，WHERE id = ? 要求编号和参数相等。',
        '此时 Java 手里只有一段文字。把编号留到第 3 行填入，换一只宠物也可以沿用这段 SQL。',
        0,0,'留出编号位置',['有 SQL 模板','待准备','7 号 · 豆包','尚未查询'],[petSql,null,null,null],[]],
      ['try (var p = conn.prepareStatement(sql)) {','让连接准备语句',
        'conn.prepareStatement 接收模板，返回 PreparedStatement。var 让编译器推断 p 的类型。try 后的括号登记一个要自动关闭的资源。',
        '得到可以绑定参数的语句对象 p。驱动可以在客户端或服务端准备语句，这一步还没有取出名字。',
        0,1,'准备 SQL',['拿到 p','有 1 个空位','7 号 · 豆包','尚未查询'],[petSql,'待绑定',null,null],[]],
      ['    p.setInt(1, 7);','给第一个问号绑定编号 7',
        'setInt 的第一个参数是位置，从 1 开始计数。第二个参数是要传的整数值。这里 1 是位置，7 才是宠物编号。',
        '语句对象记住这一次查询的编号。此时还没有执行 SELECT。',
        0,1,'第 1 项 = 7',['已给编号','id = 7','7 号 · 豆包','尚未查询'],prepared,[]],
      ['    try (var rs = p.executeQuery()) {','执行查询并接收结果集',
        'executeQuery() 使用 p 中已经绑定的参数执行查询。返回的 ResultSet 交给 rs。内层 try 管理这个结果集的生命周期。',
        '数据库返回一列 name、一行豆包。游标还停在第一行之前，要先移动它才能读列。',
        2,3,'返回 1 行',['等待读列','查询已执行','命中 7 号','在首行之前'],[petSql,'已绑定 7','首行之前',null],[['豆包']]],
      ['        if (rs.next()) {','让游标移到第一行',
        'next() 尝试前进一步，有可读的行就返回 true。if 在条件为真时执行花括号里的两行。',
        '这次读到了 7 号，游标指向豆包。按主键最多查到一行，只需要调用一次 next()。',
        3,0,'返回 true',['进入 if','查询已执行','命中 7 号','指向第 1 行'],current,[['豆包']]],
      ['            String name = rs.getString("name");','从当前行读出文字',
        '双引号里的 name 是查询返回的列名。getString 读取这一列，等号左边的 name 是保存结果的 Java 变量。',
        '结果集中的文字豆包进入 Java 变量 name。左右两处名字相同是为了便于阅读。',
        3,0,'豆包',['name = 豆包','查询已执行','命中 7 号','指向第 1 行'],named,[['豆包']]],
      ['            System.out.println(name);','把查到的名字打印出来',
        'System.out 表示标准输出，println 把括号里变量的值写出来并换行。',
        '控制台显示豆包。打印不再访问数据库。',
        0,0,'输出豆包',['输出豆包','查询已执行','命中 7 号','指向第 1 行'],named,[['豆包']]],
      ['        }','离开读取名字的范围',
        '这一处右花括号和 if 配对。块内声明的 name 到这里结束。',
        '控制台仍能看到豆包。rs 和 p 还在外层作用域里。',
        0,0,'离开 if',['已输出','语句仍在','7 号 · 豆包','指向第 1 行'],current,[['豆包']]],
      ['    }','先关闭结果集',
        '内层 try 结束，Java 自动调用 rs.close()，释放这次读取占用的结果集资源。',
        '现在不能再通过 rs 读列。关掉结果集不会改动宠物表。',
        3,3,'关闭 rs',['已输出','语句仍在','7 号 · 豆包','已关闭'],prepared,[]],
      ['}','再关闭预编译语句',
        '外层 try 结束，Java 调用 p.close()。先进入的外层资源最后关闭。',
        '这段代码只接管了语句和结果集。传进来的 conn 仍由调用方负责关闭或归还连接池。',
        1,1,'关闭 p',['输出豆包','已关闭','7 号 · 豆包','已关闭'],[petSql,null,null,null],[]]
    ],
    routes:{4:[[1,2,'查询 7 号',['等待返回','执行查询','按 id 找行','等待结果'],prepared,[]],[2,3,'返回豆包']]},
    path:[1,2,3,4,5,6,7,9,10],
    result:'setInt(1, 7) 把编号 7 绑定到第一个问号。executeQuery 取回结果集，next 定位行，getString 才真正读出豆包。',
    qa:['为什么用 PreparedStatement 绑定参数？','查询结构由 SQL 模板确定，输入按值和类型绑定，避免把用户输入当作 SQL 语法。问号用于数据值，动态表名或列名需要从允许的名称中选择。'],
    terms:{
      sql:'查询宠物名的字符串模板，里面有一个参数位置。',conn:['JDBC · 连接','数据库 Connection 对象。通过它创建要在这条连接上执行的语句。'],
      var:['Java · 局部变量','编译器根据右侧表达式确定类型。这里 p 是 PreparedStatement，rs 是 ResultSet。'],
      '"SELECT name FROM pet WHERE id = ?"':['SQL · 查询模板','从宠物表 pet 查名字 name。WHERE 将编号 id 和绑定给问号的值比较，本次绑定 7。'],
      '"name"':['JDBC · 列标签','告诉结果集要读取 name 这一列，得到文字豆包。'],
      p:'保存 PreparedStatement 的变量。先绑定编号，再执行这条查询。',prepareStatement:['JDBC · 方法','根据 sql 准备一个支持参数绑定的语句对象。'],
      setInt:['JDBC · 方法','把整数 7 绑定到编号为 1 的参数位置。'],executeQuery:['JDBC · 方法','执行已经准备好的 SELECT 查询，返回结果集。'],
      rs,next:['JDBC · 游标方法','向下一行移动。成功移到可读行时返回 true，本例第一次调用就读到豆包所在的行。'],name:'if 块里的 Java 字符串变量，值来自查询返回的 name 列。',getString
    }
  });

  const mapped = 'Book(7, 海底两万里)';
  const waiting = [null,null,null,null,null];
  const mapperArgs = ['第 1 行','0',null,null,null];
  const mappedRow = [null,null,null,null,mapped];
  window.unit({
    module:'db',id:'rowmap',name:'RowMapper 行映射',
    title:'一行图书数据怎样变成一个 Java 对象？',
    summary:'RowMapper 是 Spring JDBC 的一个接口。它约定如何把结果集中的一行转换成一个对象。这次把编号和书名放进同一个 Book。',
    concept:[
      ['谁负责移动游标','JdbcTemplate 管理查询和结果集。第 3 行的第二个参数提供行映射规则。Spring 取到一行后，会把停在这一行的结果集和行序号交给这段代码。'],
      ['箭头是什么意思','(rs, n) -> { ... } 是一个 Lambda 表达式，符合 RowMapper<Book> 接口的 mapRow 方法。rs 是当前结果集，n 是从 0 开始的行序号。'],
      ['运行前提','片段放在 Java 17 的 Spring 服务方法里，服务已注入 JdbcTemplate 对象 db。book 表的 id 是主键，编号 7 的 title 是海底两万里。查询恰好返回一行，适合用 queryForObject。']
    ],
    file:'BookQuery.java',
    nodes:[['Java 方法','code'],['JdbcTemplate','server'],['图书表','db'],['行映射','layers']],
    vars:[['rs','ResultSet','当前记录'],['n','int','行序号'],['id','int','图书编号'],['title','String','书名'],['book','Book','映射结果']],
    panel:['db','数据库返回的一行',['id','title']],
    lines:[
      ['record Book(int id, String title) {}','定义用来装数据的类型',
        'record 声明记录类。括号里的两个组件依次是整数编号和字符串书名。空花括号表示没有额外的方法。',
        'Java 自动提供构造器和 id()、title() 两个读取方法。定义类型时还没有创建书对象。',
        0,0,'声明 Book',['类型已知','待调用','有 7 号书','待接收'],waiting,[]],
      ['String sql = "SELECT id,title FROM book WHERE id=7";','只需要编号和书名',
        'SELECT 后用逗号列出 id 和 title。FROM 指向 book 表，WHERE 仅保留编号 7。这次编号是写死在 SQL 里的常量。',
        'SQL 字符串准备好了。返回的列标签正好供第 4、5 行按名称读取。',
        0,0,'准备 SQL',['查 7 号书','待调用','有 7 号书','待接收'],waiting,[]],
      ['Book book = db.queryForObject(sql, (rs, n) -> {','执行查询，把当前行交给映射函数',
        '左边 Book 是目标类型，book 是变量名。右边 queryForObject 接收 SQL 和一段映射代码。箭头左边声明两个由 Spring 传入的参数。',
        'Spring 执行 SQL 并移动游标。第一次调用映射函数时 n 为 0，rs 指向 7 号书。book 要等整个方法返回才有值。',
        1,3,'第 1 行 · n=0',['等 book','已定位首行','返回 1 行','收到 rs 和 n'],mapperArgs,[book]],
      ['    int id = rs.getInt("id");','读出编号 7',
        'getInt 按列标签取整数。双引号内的 id 是列名，等号左侧的 id 是映射函数内部的整数变量。',
        '当前图书编号是 7，行序号仍是 0。它们分别表示业务编号和结果中的排列位置。',
        3,3,'id = 7',['等 book','映射中','返回 1 行','id = 7'],['第 1 行','0','7',null,null],[book]],
      ['    String title = rs.getString("title");','取同一行里的书名',
        'getString 读取文字列。这里没有调用 next()，rs 仍然指向刚才读出编号的那一行。',
        'title 现在保存海底两万里。构造一本书所需的两个值都已齐全。',
        3,3,'海底两万里',['等 book','映射中','返回 1 行','两列齐了'],['第 1 行','0','7','海底两万里',null],[book]],
      ['    return new Book(id, title);','构造对象并返回给 Spring',
        'new Book 调用第 1 行的构造器。id 放在第一个位置，title 放在第二个位置。这里的 return 结束的是箭头后的映射函数。',
        'Spring 收到一个含 7 和海底两万里的 Book 对象。外层的 queryForObject 还要确认结果恰好有一行。',
        3,1,'返回 Book',['等 book','收到 Book','共 1 行','映射完毕'],waiting,[book]],
      ['});','把唯一的对象交给调用者',
        '右花括号收起映射函数，右圆括号结束 queryForObject 的调用，分号结束第 3 行开始的赋值。',
        '查询确实只有一行。book 接住这个对象，随后调用 book.title() 就可以读到海底两万里。',
        1,0,'完成赋值',['拿到 book','查询结束','共 1 行','已返回'],mappedRow,[book]]
    ],
    routes:{3:[
      [0,1,'SQL 与映射函数',['等 book','准备执行','有 7 号书','待接收'],waiting,[]],
      [1,2,'查 7 号书',['等 book','查询中','按编号查找','待接收'],waiting,[]],
      [2,1,'返回两列',['等 book','收到结果集','命中 7 号','待接收'],waiting,[book]],
      [1,3,'第 1 行 · n=0']
    ]},
    path:[2,3,4,5,6,7],
    result:'JdbcTemplate 执行查询并移动游标。RowMapper 只读当前行，把两列组装成一个 Book。queryForObject 再把它交给变量 book。',
    qa:['RowMapper 为什么不自己调用 next()？','JdbcTemplate 已经把游标移到当前行，RowMapper 负责把这一行转换成对象。自己再移动会跳过当前行。多行查询可以用 query 返回列表。'],
    terms:{
      Book:['Java · 记录类','自定义的图书类型。构造器按先 id 后 title 的顺序收下两个值。'],id:'图书的业务编号，来自 id 列，当前为 7。',title:'图书的书名，来自 title 列。',
      sql:'选择 7 号图书的 id 和 title 两列的固定查询。',book:'这次查询得到的单个 Book 对象。',db,
      '"SELECT id,title FROM book WHERE id=7"':['SQL · 查询','主键 7 定位一行，返回图书编号和书名两列。'],
      '"id"':['JDBC · 列标签','指定读取 id 列，当前这一行中是整数 7。'],'"title"':['JDBC · 列标签','指定读取 title 列，当前这一行中是海底两万里。'],
      '->':['Java · Lambda 表达式','左边接收当前结果集和行号，右边创建 Book 并返回。整段函数作为第二个参数传给 queryForObject。'],
      queryForObject:['Spring JDBC · 方法','这里使用带 RowMapper 的重载。查询应当恰好有一行，方法把映射出来的对象返回给调用处。'],
      rs,n:'Spring 传进来的行序号。第一行编号为 0，映射时可以不使用它。',getInt:['JDBC · 取列方法','把当前行 id 列中的值作为 Java int 读出。'],getString
    }
  });
  const emptyMapper = [null,null];
  const mapping = ['7',null];
  const binding = [['参数 id','7'],['第 1 个 ?','整数 7']];
  window.unit({
    module:'db', id:'mybatis', name:'MyBatis 参数绑定',
    title:'只写了接口，调用 title(7) 时谁去查书名？',
    summary:'MyBatis 是把 Java 方法和 SQL 关联起来的持久化框架。它为接口生成代理对象，接到方法调用后绑定参数、执行查询、转换结果。',
    concept:[
      ['代理做了什么','调用方拿到的是实现了 BookMapper 接口的代理对象。调用 title(7) 时，它根据接口名和方法名找到对应 SQL，执行后把书名交回。'],
      ['两个 id 在哪儿碰头','@Param 把输入 7 命名为 id。SQL 中 #{id} 按这个名字取值。等号左边的 id 是数据库列名，两个名字也可以取成不同的。'],
      ['从哪一步开始','Spring Boot 已集成 MyBatis 并扫描这个接口。book 表里 7 号书的 title 是海底两万里。播放从业务代码调用注入的 mapper.title(7) 开始。']
    ],
    file:'BookMapper.java',
    nodes:[['调用方','user'],['接口代理','code'],['JDBC 驱动','server'],['图书表','db']],
    vars:[['id','int','调用参数'],['返回值','String','查询到的书名']],
    panel:['db','从参数名称到绑定位置',['位置','内容']],
    lines:[
      ['@Mapper','把接口标记给扫描器','@Mapper 是 MyBatis 的注解。集成配置在扫描时识别带有此标记的接口。','启动时为这个接口注册代理，尚未发出查询。',1,1,'扫描接口',['尚未调用','识别接口','等待语句','7 号书'],emptyMapper,[]],
      ['public interface BookMapper {','声明查书接口','public 表示公开，interface 声明接口，BookMapper 是程序员起的接口名。花括号里列出可调用的方法。','业务代码可以按 BookMapper 类型接收代理，无需手写一个实现类。',1,1,'接口就绪',['尚未调用','准备代理','等待语句','7 号书'],emptyMapper,[]],
      ['    @Select("SELECT title FROM book WHERE id=#{id}")','把有名字的参数变成占位符',
        '@Select 指定查询语句。SELECT title FROM book 取书名，WHERE id=#{id} 按编号过滤。MyBatis 把 #{id} 解析为 ? 和对应的参数信息。',
        '代理按第 4 行给的名称找到 7，委托 JDBC 绑定到第一个问号。数据库返回一行一列，MyBatis 将它读作 String 交回。',
        1,0,'返回书名',['海底两万里','完成映射','查询结束','命中 7 号'],[null,'海底两万里'],[...binding,['title','海底两万里']]],
      ['    String title(@Param("id") int id);','调用 title(7)，参数有了名字',
        'String 是返回类型，title 是方法名。@Param("id") 给整数参数取一个 MyBatis 可用的名字。分号表示这里只声明方法。',
        '调用者传入 7。代理收到名为 id 的参数，按方法找到上方的查询。动画先到这行，再去看 SQL 怎样使用这个值。',
        0,1,'title(7)',['等书名','id = 7','等待语句','7 号书'],mapping,[['参数 id','7']]],
      ['}','结束接口定义','这处花括号与 interface 行配对。接口在此结束，代理的执行逻辑由框架提供。','阅读接口时到这里就结束了。实际调用的结果已经在第 3 行交回。',1,1,'接口结束',['海底两万里','调用结束','已完成','命中 7 号'],[null,'海底两万里'],[['title','海底两万里']]]
    ],
    routes:{3:[
      [1,2,'绑定 ? = 7',['等书名','解析参数','绑定整数 7','待查询'],mapping,binding],
      [2,3,'查 7 号书',['等书名','等待结果','执行查询','按 id 查找'],mapping,binding],
      [3,1,'取到一列',['等书名','读成 String','返回结果','命中 7 号'],mapping,[...binding,['title','海底两万里']]],
      [1,0,'返回书名']
    ]},
    path:[4,3],result:'title(7) 触发代理，@Param 给 7 命名，#{id} 让 MyBatis 绑定这个值。调用方最后拿到字符串海底两万里。',
    qa:['MyBatis 的 #{} 与 ${} 区别是什么？','#{} 通常生成占位符，值交给 JDBC 绑定。${} 会直接替换 SQL 文本。动态表名或排序列要由后端从允许的名称中选取。'],
    terms:{
      '@Mapper':['MyBatis · 注解','标出要由 MyBatis 管理的接口，扫描器据此注册对应代理。'],BookMapper:'自定义的图书查询接口，文件名和这个公开接口名一致。',
      '@Select':['MyBatis · 注解','把括号中的查询语句关联到下方的 title 方法。'],'@Param':['MyBatis · 注解','把方法实参 7 命名为 id，供 SQL 中的 #{id} 使用。'],
      '"SELECT title FROM book WHERE id=#{id}"':['MyBatis · 查询模板','等号左边是编号列，右边的 #{id} 从方法参数里取编号，MyBatis 用 JDBC 绑定值 7。'],
      '"id"':['MyBatis · 参数名称','把 Java 方法的参数命名为 id，和查询里的 #{id} 对应。'],
      title:'接口中的查书名方法。传入 7 后会得到字符串海底两万里。',id:'调用者传进来的图书编号 7。'
    }
  });

  const readers = [['小林','待匹配'],['小何','待匹配']];
  const joined = [['小林','51'],['小林','52'],['小何','NULL']];
  const counts = [['小林','2'],['小何','0']];
  window.unit({
    module:'db',id:'join',name:'左连接与分组',
    title:'统计每人借书次数，怎样让没借过书的人也显示 0？',
    summary:'LEFT JOIN 把两张表中有关联的行配在一起，保留左表所有人。把同一人的记录分成一组，便能数出每人的借书次数。',
    concept:[
      ['先看两张表','reader 表中 1 号是小林，2 号是小何。loan 表每行代表一次借书。记录 51 和 52 的 reader_id 都是 1，没有人用 2 号借过书。'],
      ['为什么用左连接','小何在右表找不到匹配行。左连接仍给他保留一行，右侧的列用 NULL 表示缺值。COUNT(列名) 跳过这些空值。'],
      ['怎样读这条 SQL','在 MySQL 中整条执行。两个表的 id 都是非空主键。动画按查询的逻辑含义拆开讲解，数据库可自行安排实际执行步骤。']
    ],
    file:'BorrowCount.sql',
    nodes:[['读者表','users'],['借阅表','db'],['匹配结果','layers'],['统计结果','screen']],
    vars:[['r','reader','左表别名'],['l','loan','右表别名']],
    panel:['db','匹配时看借阅号，分组后看次数',['姓名','借阅号或次数']],
    lines:[
      ['SELECT r.name, COUNT(l.id) AS times','每组只数有借阅号的行',
        'r.name 指读者姓名。COUNT(l.id) 数每组里非 NULL 的借阅号，AS times 给结果列取名 times。',
        '小林有 51、52 两个非空编号，得到 2。小何只有一个 NULL，结果是 0。',
        2,3,'小林 2 · 小何 0',['共 2 人','共 2 次','分成 2 组','2 次和 0 次'],['读者表','借阅表'],counts],
      ['FROM reader AS r','先列出所有读者','FROM 指定起点。AS r 给 reader 表起短名，后文 r.id 就表示该表中的读者编号。','先放入小林和小何。这一步决定了需要保留哪些人。',0,2,'两位读者',['1 林 · 2 何','待匹配','两名读者','待统计'],['读者表',null],readers],
      ['LEFT JOIN loan AS l','把借阅表放在右边','LEFT JOIN 表示左连接，loan 是借阅表，l 是小写字母 L，作为右表的别名。','拿到两条借阅记录，接下来用 ON 判断分别属于谁。',1,2,'借阅 51、52',['共 2 人','两次都属 1 号','准备配对','待统计'],['读者表','借阅表'],readers],
      ['    ON l.reader_id = r.id','按读者编号配对','ON 指定关联条件。l.reader_id 记录谁借的书，r.id 是读者的编号，等号要求两边编号相同。','小林的编号 1 匹配两次，展开成两行。小何一条都没匹配到，仍保留一行，借阅号填 NULL。',1,2,'组合为 3 行',['共 2 人','借阅 51、52','林两行 · 何一行','待统计'],['读者表','借阅表'],joined],
      ['GROUP BY r.id, r.name;','把同一人的行归到一起','GROUP BY 后列出分组依据。读者编号和姓名都相同的记录归成一组。分号结束整条 SQL。','小林一组有两条借阅号，小何一组只有空值。按编号分组也能区分同名读者。接下来才计算第 1 行的 COUNT。',2,2,'3 行分成 2 组',['共 2 人','共 2 次','2 组','等待计数'],['读者表','借阅表'],[['小林','51、52'],['小何','NULL']]]
    ],
    path:[2,3,4,5,1],result:'左连接保留小何，COUNT(l.id) 跳过空编号，得到小林 2 次、小何 0 次。没有 ORDER BY 时不保证显示顺序。',
    qa:['为什么这里不能用 COUNT(*)？','COUNT(*) 会数左连接保留的整行，小何也会被数成 1。COUNT(l.id) 只数非空借阅号，所以小何是 0。换成内连接则会丢掉小何。'],
    terms:{
      reader:'存放读者编号和姓名的表，也是本次左连接的左表。',loan:'借阅表，每条记录代表一次借书。',r:'reader 的临时别名，用来注明列属于读者表。',l:'loan 的临时别名，用来注明列属于借阅表。',
      id:'看点左侧。r.id 是读者编号 1、2，l.id 是借阅记录编号 51、52。',name:'读者的姓名，小林或小何。',reader_id:'借阅记录中标记借书人的编号，和读者表的主键配对。',times:'给 COUNT 计算出来的列起一个便于读取的名字。',COUNT:'聚合函数，按组统计参数中非 NULL 值的数量。'
    }
  });
  const menuKeys = [['2','400','7'],['2','600','8'],['2','800','9']];
  const menuHits = menuKeys.slice(1);
  window.unit({
    module:'db',id:'cover',name:'联合与覆盖索引',
    title:'找 2 号店 5 到 8 元的菜，怎样从索引里直接取齐数据？',
    summary:'联合索引把多列按先后顺序排在一起。先定位 2 号店，再在店内按价格找菜。查询需要的列都能从这棵索引取到，就叫索引覆盖了查询。',
    concept:[
      ['B+ 树里有什么','InnoDB 用 B+ 树组织索引。上层的键和子页指针帮助定位，最底层的叶子页按键有序并彼此相连。找到范围起点后，可以顺着读下去。'],
      ['为什么有第三列','dish 表主键是 id。二级索引按店号 store_id、价格 cents 排列，叶子记录还带上主键 id。只要价格和编号时，通常省掉按 id 再找整行的回表步骤。'],
      ['准备哪些数据','在 MySQL 的 InnoDB 表中，2 号店有 7、8、9 号三道菜，各卖 400、600、800 分。其他店还有很多菜。演示假定优化器选中这条索引，只展示 2 号店的片段。']
    ],
    file:'MenuIndex.sql',
    nodes:[['菜单表','db'],['联合索引','layers'],['价格范围','search'],['查询结果','screen']],
    vars:[['store_id','INT','目标店号'],['cents','INT','目标价格范围'],['id','主键','命中的菜号']],
    panel:['db','二级索引中的记录',['店号','价格（分）','主键 id']],
    lines:[
      ['CREATE INDEX idx_menu','给新索引取名','CREATE INDEX 表示为现有表建立索引。idx_menu 是自定义的索引名。整条语句要读到下一行分号才结束。','先确定名称。定义索引要指定哪张表、哪些列及它们的排列顺序。',1,1,'准备建立',['已有菜品','准备 idx_menu','尚未查找','待查询'],[null,null,null],[]],
      ['ON dish (store_id, cents);','先按店号，再按价格排序',
        'ON dish 指定菜单表。括号里的列顺序决定索引的排序规则。店号相同的条目聚在一起，在同一店内再按价格排。',
        '数据库建立二级索引。2 号店这一段依次是 400、600、800 分，每条索引记录里还能看到对应主键 7、8、9。',
        0,1,'建立索引',['数据未变','店号 → 价格','尚未查找','待查询'],[null,null,null],menuKeys],
      ['SELECT id, cents','从命中的条目取出两列',
        'SELECT 列出最终要给调用者的内容。id 是主键，cents 是索引的第二列。两列在这棵二级索引的叶子记录里都有。',
        '读出编号 8、价格 600 分和编号 9、价格 800 分。表格展示索引记录，实际查询结果只输出 id 和 cents。',
        2,3,'8 号和 9 号',['无需再取整行','覆盖所需列','命中 2 条','8 / 600 · 9 / 800'],['2','500 至 800','8、9'],menuHits],
      ['FROM dish','指定要查的菜单表','FROM 后写表名。优化器根据查询条件、要返回的列以及统计信息选择读取方式。','这次选到了刚建立的 idx_menu。动画随后展开两个筛选条件如何确定查找范围。',0,1,'读取 idx_menu',['菜单查询','选用 idx_menu','等待条件','待查询'],[null,null,null],menuKeys],
      ['WHERE store_id = 2','先固定最左边的店号',
        'WHERE 开始筛选。等号右边的 2 是固定值，等号左边是联合索引排第一的店号。',
        '把候选范围缩到店号为 2 的连续区间。在这段里面，价格已经排好序。两处条件最终共同确定索引扫描范围。',
        1,2,'店号 = 2',['菜单查询','定位 2 号店','店内 3 条','待取值'],['2',null,null],menuKeys],
      ['  AND cents BETWEEN 500 AND 800;','限定含两端的价格区间',
        '第一个 AND 要求店号和价格两个条件同时成立。BETWEEN 500 AND 800 包含两个端点，价格单位是分。',
        '以 (2, 500) 为下界寻找，第一条符合的是 600 分。下一条 800 分也符合。400 分的菜排在范围外。',
        1,2,'600、800 分',['菜单查询','按价格有序','命中 2 条','待取值'],['2','500 至 800',null],menuHits]
    ],
    path:[1,2,4,5,6,3],
    result:'店号确定一段，价格确定这段中的范围。两条叶子记录已经有价格和主键，足够返回 (8, 600) 和 (9, 800)。',
    qa:['联合索引的最左匹配看什么顺序？','看建索引时列的排列顺序。这里先按店号，再按价格。只给价格时，同价菜品会分散在不同店号下，通常很难直接定位成一个连续区间。交换 WHERE 中条件的书写顺序不会改变索引结构。'],
    terms:{
      INDEX:'指定创建的对象是索引。这里给已有菜单表增加一种有序的查找方式。',idx_menu:'菜单表上由店号和价格组成的二级索引名。',dish:'每行代表一道菜的菜单表，主键为 id。',store_id:'店铺编号。联合索引把同一家店的菜排在一起。',cents:'菜的单价，按分保存。500 分是 5 元。',id:'菜品主键。InnoDB 的二级索引记录中还保存主键值，可直接取出 8 和 9。',BETWEEN:'闭区间筛选，500 和 800 两个端点都包含在内。'
    }
  });

  const planKey = [['type','ref'],['key','idx_user']];
  const planTable = [...planKey,['rows / Extra','3 / Using index']];
  const planValues = ['ref','idx_user','3','Using index'];
  const noPlan = [null,null,null,null];
  window.unit({
    module:'db',id:'plan',name:'读懂 EXPLAIN',
    title:'按用户查订单号，怎样知道 MySQL 打算走哪个索引？',
    summary:'EXPLAIN 展示数据库打算怎样执行 SQL。看一份示例计划，分清它准备使用的索引、估计要读的记录数和真正的订单查询结果。',
    concept:[
      ['要排查的查询','orders 表有很多订单，主键是 id，user_id 表示下单人。已有普通二级索引 idx_user(user_id)。这次只想取 42 号用户的订单编号。'],
      ['先看哪几列','type 表示访问方式，key 是优化器选中的索引，rows 是估计检查的行数，Extra 给出附加信息。possible_keys 仅列出候选索引。'],
      ['演示数据的边界','在 MySQL 上用传统表格格式查看。这里假定计划为 ref、idx_user、3、Using index。真实结果会随数据分布和统计信息变化，实际行数与耗时要另行测量。']
    ],
    file:'OrderPlan.sql',
    nodes:[['SQL 窗口','screen'],['优化器','cpu'],['索引信息','layers'],['执行计划','file']],
    vars:[['type','访问方式','怎样查找'],['key','索引名','实际选用'],['rows','估算值','预计检查行数'],['Extra','附加信息','是否覆盖']],
    panel:['db','示例计划中的关键列',['计划列','示例值']],
    lines:[
      ['EXPLAIN FORMAT=TRADITIONAL','请求一份表格形式的计划',
        'EXPLAIN 放在 SELECT 前，请 MySQL 解释查询方案。FORMAT=TRADITIONAL 选用逐列展示的传统格式。',
        '这条语句的输出是计划。接下来的 SELECT 描述要分析的查询，客户端不会收到用户的订单列表。',
        0,1,'请生成计划',['提交整条 SQL','开始规划','已有 idx_user','待生成'],noPlan,[]],
      ['SELECT id','确认查询需要哪些列','SELECT id 表示查询本来只需要订单编号。优化器会考虑通过索引就能取得哪些列。','id 是主键，也在 idx_user 的叶子记录中。只取这一列给覆盖查询创造了条件。',1,1,'只取 id',['等待计划','只需主键','已有 idx_user','待生成'],noPlan,[['所需列','id']]],
      ['FROM orders','检查订单表有哪些索引','FROM 指出分析哪张表。优化器读取表结构和统计信息，比较候选访问方式。','orders 有主键和普通索引 idx_user。是否选择它还取决于下一行的条件和预计成本。',1,2,'检查索引',['等待计划','比较成本','主键及 idx_user','待生成'],noPlan,[['表','orders'],['已有索引','PRIMARY、idx_user']]],
      ['WHERE user_id = 42;','按用户编号等值查找',
        'WHERE user_id = 42 允许按普通索引找出同一个值对应的多条记录。示例计划用 ref 表示这类等值访问，用 key 指出 idx_user。',
        'rows 为 3 表示预计检查约 3 行。Extra 的 Using index 表示索引覆盖查询所需的列。这四个值描述方案，不能证明实际查出了 3 张订单。',
        3,0,'返回计划',['看到执行计划','已选方案','idx_user','估计约 3 行'],planValues,planTable]
    ],
    routes:{4:[
      [2,1,'按用户索引查找',['等计划','选择 ref','idx_user','待整理'],['ref','idx_user',null,null],planKey],
      [1,3,'估算 3 行',['等计划','估算完毕','覆盖查询','写入计划'],planValues,planTable],
      [3,0,'返回计划']
    ]},
    path:[1,2,3,4],result:'key 指出选中了 idx_user，type 为 ref，rows 估算约检查 3 行，Using index 说明所需列已覆盖。这里没有返回任何订单编号。',
    qa:['EXPLAIN 的 rows 能当成实际返回行数吗？','不能。rows 是优化器基于统计信息估计的检查行数。排查慢查询还要结合过滤条件、实际扫描量和耗时。在合适的测试环境用 EXPLAIN ANALYZE 可以执行查询并观察实际情况。'],
    terms:{
      EXPLAIN:'让数据库解释后面查询的执行计划。',FORMAT:'控制计划的输出形式。',TRADITIONAL:'传统表格格式，可分别查看 type、key、rows 和 Extra。',id:'订单主键，也是本次查询希望取回的唯一一列。',orders:'订单表，一位用户可以有多张订单。',user_id:'订单所属用户的编号，普通索引 idx_user 建在这一列上。'
    }
  });
  const free = [['7','0','空闲']];
  const held = [['7','1','事务内暂占']];
  const cancel = ['已开启','true',null];
  const cancelled = ['已回滚',null,'Cancelled'];
  window.unit({
    module:'db',id:'springtx',name:'Spring 事务代理',
    title:'试订 7 号座位后取消，谁把座位恢复为空闲？',
    summary:'Spring 事务代理会包住一次业务方法调用。它先开启或加入事务，方法退出时根据结果决定提交或回滚。本次用主动取消演示受检异常的回滚规则。',
    concept:[
      ['先认清调用者','业务代码从另一个对象调用 Spring 管理的座位服务。注入的服务引用先经过代理。代理调用真正的 book 方法，JdbcTemplate 使用同一数据源的事务连接。'],
      ['为什么指定回滚条件','Cancelled 继承 Exception，属于受检异常。Spring 的通常默认规则会对 RuntimeException 和 Error 回滚。这里通过 rollbackFor 明确把 Cancelled 也列入回滚范围。'],
      ['只演示一次取消','示例放在启用事务管理的 Spring 服务类里。外层没有事务，调用者执行 service.book(true) 并接住取消信号。seat 表有一张空闲的 7 号座位，taken 为 0。这里省略其他订座规则。']
    ],
    file:'SeatService.java',
    nodes:[['调用方','user'],['事务代理','shield'],['订座方法','code'],['座位表','db']],
    vars:[['事务','Spring','当前状态'],['cancel','boolean','是否取消'],['异常','Exception','取消信号']],
    panel:['db','7 号座位在本次操作中的状态',['id','taken','含义']],
    lines:[
      ['class Cancelled extends Exception {}','定义一个能被识别的取消信号',
        'class 声明一个类，extends 表示继承。Cancelled 直接继承 Exception，空花括号表示这里没有额外字段和方法。',
        '这是自定义的受检异常类型。声明类型时不会取消订座，真正创建并抛出它的是第 5 行。',
        2,2,'定义 Cancelled',['准备试订','尚未调用','定义类型','空闲'],[null,null,null],free],
      ['@Transactional(rollbackFor = Cancelled.class)','代理识别规则，开启事务',
        '@Transactional 为下面的方法提供事务配置。rollbackFor 指定会触发回滚的异常类型，Cancelled.class 表示这个类本身。',
        '调用者传入 true。代理在调用业务方法前开启事务，并记住 Cancelled 应该触发回滚。这行注解本身是配置信息。',
        0,1,'book(true)',['请求试订','开启事务','等待调用','空闲'],['已开启',null,null],free],
      ['public void book(boolean cancel) throws Cancelled {','代理调用真正的订座方法',
        'public 表示公开，void 表示没有普通返回值。boolean 参数只能是 true 或 false。throws 声明可能向调用者传出哪种受检异常。',
        '代理把 true 传给 cancel。此时已处于事务中，方法将先试占座位，再按传入的标记取消。',
        1,2,'cancel = true',['等待结果','管理事务','收到 true','空闲'],cancel,free],
      ['    db.update("UPDATE seat SET taken=1 WHERE id=7");','在事务内暂时占用座位',
        'db.update 执行一条写操作。UPDATE seat 指向座位表，SET taken=1 写入占用标记，WHERE id=7 只改指定座位。',
        '当前事务已经把 taken 从 0 改成 1。这里还没有提交，代理仍能让数据库撤销这次修改。',
        2,3,'暂时占用',['等待结果','尚未提交','已写入 1 行','事务内占用'],cancel,held],
      ['    if (cancel) throw new Cancelled();','抛出取消信号，代理要求回滚',
        'if 判断 cancel。它为 true 时，new 创建一个 Cancelled 对象，throw 抛出它并中断方法。代理能看到这个传出方法的异常。',
        '异常匹配第 2 行的规则。代理要求数据库回滚，taken 从 1 恢复成 0。完成回滚后，代理再把取消信号传给调用方。',
        1,0,'已取消',['收到取消','回滚完成','已退出','恢复空闲'],cancelled,free],
      ['}','标出方法体的结束位置','这个右花括号与第 3 行配对。第 5 行已经抛出异常，因此本次调用没有正常走到方法末尾。','实际回滚动作由代理在方法向外抛出 Cancelled 后触发。花括号只标明代码的边界。',2,2,'方法边界',['收到取消','回滚完成','已退出','恢复空闲'],cancelled,free]
    ],
    routes:{5:[
      [2,1,'抛出 Cancelled',['等待结果','命中回滚规则','异常退出','尚未提交'],['待回滚',null,'Cancelled'],held],
      [1,3,'ROLLBACK',['等待结果','执行回滚','已退出','恢复空闲'],cancelled,free],
      [1,0,'传出取消信号']
    ]},
    path:[2,3,4,5],
    result:'代理先开启事务。book 抛出 Cancelled 时，rollbackFor 规则匹配，数据库撤销占座。最后 7 号座位的 taken 仍为 0。',
    qa:['标了 @Transactional，为什么有时没有按预期回滚？','默认代理模式下，同类内部直接调用会绕过内层方法的代理。方法内部捕获异常后正常返回，代理通常也看不到这个异常。受检异常默认一般不触发回滚，需要按业务配置 rollbackFor。'],
    terms:{
      Cancelled:'示例定义的受检异常，用来把这次试订的取消决定传回调用者。',extends:'声明继承关系。这里让 Cancelled 成为 Exception 的子类。',Exception:'Java 异常基类之一，直接继承它定义的 Cancelled 属于受检异常。',
      '@Transactional':['Spring · 事务注解','指定方法的事务属性。调用经过代理时，代理根据这些属性开启、加入或结束事务。'],rollbackFor:'注解属性，指定除默认规则之外还需触发回滚的异常类型。',book:'负责试占座位并接收取消决定的业务方法。',
      cancel:'调用者请求取消时传入 true。',throws:'在声明中列出方法可能传出的受检异常。',throw:'把后面创建的具体异常对象抛给上层，这次方法在此退出。',db,update:['Spring JDBC · 方法','在当前事务连接上执行 UPDATE，返回影响行数。此处只执行写入，不接收行数。']
    }
  });

  const oldPrice = [['当前记录','800']];
  const history = [['当前记录','900'],['可还原的旧值','800']];
  const view = ['运行中','第一次读的视图','800'];
  const viewDone = ['已结束',null,'800'];
  window.unit({
    module:'db',id:'mvcc',name:'MVCC 与隔离级别',
    title:'菜价已经从 8 元改成 9 元，为什么第二次查询仍看到 8 元？',
    summary:'MVCC 是多版本并发控制。InnoDB 通过版本信息和读取规则，让查询读到自己可见的数据。跟着连接 A 读两次，中间让连接 B 改价并提交。',
    concept:[
      ['先分清两条连接','在同一个 MySQL 数据库中打开 A、B 两个窗口。第 4 行单独在 B 执行，B 已开启自动提交。其余行都在 A 执行。InnoDB 表 dish 里 7 号菜的初始价格为 800 分。'],
      ['什么是读视图','Read View 记录判断版本可见性所需的信息。行上有修改它的事务编号和指向撤销记录的指针。新版本不可见时，InnoDB 可以利用 undo 日志还原旧值。'],
      ['隔离级别决定什么','隔离级别规定并发事务能看见哪些变化。这里 A 使用可重复读，普通 SELECT 通常共用首次快照读建立的视图。A 不修改菜价，查询也不加 FOR UPDATE。']
    ],
    file:'TwoSessions.sql',
    nodes:[['连接 A','user'],['读视图','search'],['菜价记录','db'],['连接 B','user']],
    vars:[['A','事务','当前状态'],['Read View','读取规则','A 使用的视图'],['读数','分','A 最近一次查询']],
    panel:['db','当前价格与可读取的旧版本',['版本','价格（分）']],
    lines:[
      ['SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;','A 为下一笔事务指定可重复读',
        'SET TRANSACTION 指定事务属性。ISOLATION LEVEL 表示隔离级别，REPEATABLE READ 表示可重复读。没有 SESSION 修饰时这里只设置下一笔事务。',
        '先在 A 中执行。此时 7 号菜的价格是 800 分，还没有开始查询。',
        0,0,'设为可重复读',['准备事务','尚未建立','800 分','待改价'],['待开始',null,null],oldPrice],
      ['START TRANSACTION;','A 开启事务','START TRANSACTION 把接下来的操作放进同一事务，直到连接 A 提交或回滚。','普通的 START TRANSACTION 在这里还没建立快照，要等第一次一致性读取。',0,0,'开始事务',['事务中','尚未建立','800 分','待改价'],['运行中',null,null],oldPrice],
      ['SELECT cents FROM dish WHERE id=7;','A 第一次读，建立读视图',
        'SELECT 取 cents 列。FROM dish 表示菜单表，WHERE id=7 按主键找这道菜。普通查询在这里执行快照读。',
        'A 第一次读到已经提交的 800 分，同时建立了本事务后续快照读会复用的视图。',
        1,0,'第一次 800',['读到 800','视图已建立','800 分','待改价'],view,oldPrice],
      ['UPDATE dish SET cents=900 WHERE id=7;  /* B */','仅在连接 B 改价并自动提交',
        'UPDATE 找到 7 号菜并把 cents 写成 900。斜杠星号中的 B 是提示操作者切换窗口的注释，SQL 本身不会切换连接。',
        '等 B 执行完并提交再回到 A。最新记录变成 900，撤销日志保留还原 800 所需的信息。A 的读视图没有改变。',
        3,2,'提交 900',['上次读 800','沿用旧视图','新值 900','改价已提交'],view,history],
      ['SELECT cents FROM dish WHERE id=7;','A 再用原来的视图读一次',
        '回到 A，在同一事务重复第 3 行的普通 SELECT。InnoDB 对照读视图判断这个版本能否被 A 看见。',
        '900 来自建立视图后才执行的 B，对这次快照读不可见。InnoDB 利用撤销记录还原旧版本，A 又读到了 800。',
        1,0,'第二次 800',['仍读到 800','选旧版本','最新 900','已经提交'],view,history],
      ['COMMIT;','A 结束这笔事务','COMMIT 提交 A 的事务，原来的事务读视图到这里结束。','结束 A 的读取不会撤销 B 的改价。当前已提交的数据仍是 900，旧版本何时清理由 InnoDB 决定。',0,1,'结束旧视图',['事务结束','不再使用','最新 900','已经提交'],viewDone,[['当前记录','900']]],
      ['SELECT cents FROM dish WHERE id=7;','A 在事务外重新查询','上一笔事务已经提交。新的普通查询会按新的可见性信息读同一行。','B 的修改在这次读取开始前已经提交。A 现在读到 900 分，也就是 9 元。',2,0,'新查询 900',['读到 900','新查询','最新 900','已经提交'],['上笔已结束',null,'900'],[['当前记录','900']]]
    ],
    routes:{
      3:[[0,1,'建立视图',['查询中','首次快照读','800 分','待改价'],['运行中','第一次读的视图',null],oldPrice],[1,0,'读到 800']],
      5:[[0,1,'沿用视图',['再次查询','沿用旧视图','最新 900','已经提交'],view,history],[2,1,'还原旧值 800',['等待结果','可见 800','最新 900','已经提交'],view,history],[1,0,'仍是 800']]
    },
    path:[1,2,3,4,5,6,7],result:'A 的同一笔事务内两次都读到 800 分。结束事务后再查，才读到 B 已提交的 900 分。新的写入已经成功，旧视图仍能读取先前可见的版本。',
    qa:['读已提交 RC 和可重复读 RR 的快照读有什么区别？','在 InnoDB 中，RC 通常每次普通快照查询建立新读视图。RR 通常沿用同一事务第一次快照读的视图。这个例子如果用 RC，A 第二次就能看到 B 已提交的 900 分。'],
    terms:{
      ISOLATION:'隔离，描述两个事务进行中的读写如何相互影响。',LEVEL:'与 ISOLATION 连用，表示接下来指定的是隔离级别。',REPEATABLE:'与 READ 连用，表示本例使用可重复读。',READ:'在 REPEATABLE READ 中指读取，两个词合起来是一种事务隔离级别。',
      cents:'这道菜的价格，使用整数分。800 分等于 8 元。',dish:'保存菜单价格的 InnoDB 表。',id:'菜品主键，两个窗口都操作编号 7。',B:'注释提醒在第二条连接上执行这一条改价语句。'
    }
  });
  const draft = [['7','待定','3']];
  const revised = [['7','周六','4']];
  const revisions = ['3','3','3',null];
  const oneSaved = ['3','3','4','1'];
  const conflict = ['3','3','4','0'];
  window.unit({
    module:'db',id:'optimistic',name:'乐观锁与版本号',
    title:'两个人同时改活动日期，怎样避免旧页面覆盖新安排？',
    summary:'乐观锁让用户先各自编辑。保存时，把打开页面时看到的版本号一起带回数据库。只有版本仍然相同，才允许修改并把版本号加一。',
    concept:[
      ['两个人看到的内容','event_plan 表里，id 为 7 的活动日期标签 label 是待定，版本 ver 是 3。甲和乙都在此时打开页面，甲想改成周六，乙想改成周日。'],
      ['谁来判断能否保存','把检查版本和更新版本写在同一条 UPDATE 中。数据库处理写入时仍会用锁保护记录，用户从打开页面到点保存的这段时间不必一直持有数据库锁。'],
      ['怎样重现这一次保存','在打开自动提交的 MySQL 连接上按顺序执行。第一行代表双方读到的初始内容。第 2、3 行模拟甲先保存，第 4、5 行模拟乙随后拿旧版本保存。所有编辑入口都必须遵守版本规则。']
    ],
    file:'EditEvent.sql',
    nodes:[['甲的页面','user'],['乙的页面','user'],['条件更新','shield'],['活动安排表','db']],
    vars:[['甲','旧版本','甲打开时的版本'],['乙','旧版本','乙打开时的版本'],['ver','INT','库内版本'],['影响行数','整数','最近一次更新']],
    panel:['db','活动安排表 event_plan',['id','label','ver']],
    lines:[
      ['SELECT label, ver FROM event_plan WHERE id=7;','双方都从第 3 版开始编辑',
        'SELECT 取出日期标签和版本号。FROM 指定活动表，WHERE id=7 仅查 7 号活动。',
        '在任意一方保存前，两人各查一次同一行。每个页面都保留读到的版本号 3，保存时会带回这个值。',
        3,1,'均为第 3 版',['待定 · 版本 3','待定 · 版本 3','等待保存','待定 · 版本 3'],revisions,draft],
      ["UPDATE event_plan SET label='周六', ver=ver+1",'甲希望把日期改成周六',
        'UPDATE 指定表。SET 后是两个用逗号分隔的赋值，单引号括起文字。ver=ver+1 表示用数据库内的原版本加 1。',
        '这是甲想写入的新值。还要接上下一行条件才是一条完整的更新，界面里的旧版本仍是 3。',
        0,2,'甲提交周六',['提交周六','仍在编辑','等版本条件','待定 · 版本 3'],revisions,draft],
      ['WHERE id=7 AND ver=3;','甲的版本相符，写入第 4 版',
        'AND 表示两项同时成立。id 锁定要改的那条活动记录，ver 要求库中的版本等于甲打开页面时看到的 3。',
        '库里确实是第 3 版。这条 UPDATE 同时改日期和版本，影响 1 行。自动提交后数据库中是周六、第 4 版。',
        2,3,'版本 3 → 4',['保存成功','仍持有版本 3','更新 1 行','周六 · 版本 4'],oneSaved,revised],
      ["UPDATE event_plan SET label='周日', ver=ver+1",'乙带着旧页面提交周日',
        '乙提交的 SET 把候选日期改成周日。只有接下来的条件成立，版本才会再增加。',
        '乙的页面仍带着第 3 版。数据库中已经是第 4 版，等待条件判断。',
        1,2,'乙提交周日',['保存成功','提交周日','等版本条件','周六 · 版本 4'],oneSaved,revised],
      ['WHERE id=7 AND ver=3;','库里的 4 和乙的 3 不相等',
        '这里的 3 来自乙原来打开的页面。记录编号匹配，但版本条件不成立，因此整条 UPDATE 找不到符合条件的行。',
        '数据库返回受影响行数 0。周六没有被覆盖，版本也不会升到 5。业务代码拿到 0 后应提示用户重新读取再确认。',
        3,1,'影响 0 行',['保存成功','需要刷新','版本不匹配','周六 · 版本 4'],conflict,revised],
      ['SELECT ROW_COUNT() AS changed;','让 SQL 窗口显示上次更新行数',
        'ROW_COUNT() 是 MySQL 函数，读取同一连接上刚执行的写语句所影响的行数。AS changed 给输出列起名。',
        '乙的 UPDATE 后立刻执行这条查询，结果是 0。Java 使用 JdbcTemplate.update 时可以直接拿到行数。',
        2,1,'changed = 0',['保存成功','看到 0 行','乙未改动','周六 · 版本 4'],conflict,revised],
      ['SELECT label, ver FROM event_plan WHERE id=7;','重新读取，确认保留下来的版本',
        '重复最初的查询，取出当前已经提交的日期标签和最新版本号。',
        '现在乙也能看到周六、第 4 版，可以根据最新安排决定是否还要修改。',
        3,1,'周六 · 第 4 版',['保存成功','看到新安排','检查完成','周六 · 版本 4'],conflict,revised]
    ],
    routes:{
      1:[[3,0,'甲读到版本 3',['待定 · 版本 3','准备读取','等待保存','待定 · 版本 3'],['3',null,'3',null],draft],[3,1,'乙读到版本 3']],
      5:[[2,3,'核对 4 和 3',['保存成功','等待结果','检查版本','周六 · 版本 4'],oneSaved,revised],[3,1,'影响 0 行']]
    },
    path:[1,2,3,4,5,6,7],
    result:'甲凭版本 3 更新成功，版本升到 4。乙带着版本 3 再保存，影响 0 行，重新读取看到的是周六、第 4 版。',
    qa:['乐观锁更新返回 0 行，一定是版本冲突吗？','先确认记录是否仍存在，以及其他更新条件是否满足。本例能确认记录存在且版本变了，所以是并发修改。实际处理时应重新读取并根据业务决定提示用户或重试。'],
    terms:{
      event_plan:'活动安排表。每次修改同一条活动安排都要检查并更新版本。',label:'活动日期的文字标签，初始为待定，甲保存后变成周六。',id:'活动的主键，两位同学都编辑 7 号活动。',ver:'版本号。读取时保存旧值，写入时检查旧值，成功才把库内版本加 1。',ROW_COUNT:['MySQL · 函数','在这里紧跟乙的 UPDATE，读出它影响的行数 0。'],changed:'本次查询把行数的输出列叫作 changed。'
    }
  });
})();
