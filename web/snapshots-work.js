window.SNAPSHOTS ||= {};

(() => {
  // 单独悬停时取行号，播放时先取行号加传递序号。最后一次传递就是这一行的结果。
  const emptyQuote = [null, null, null, null];
  const args = ['A', '3', null, null];
  const inCalculate = ['A', '3', '3', null];
  const quoted = ['A', '3', null, '60'];
  const request = ['请求', 'GET /tickets/A?count=3'];
  const quoteResult = [emptyQuote, [request, ['HTTP 状态', '200'], ['页面', 'A场共60元']]];
  const priceResult = [quoted, [request, ['计算结果', '60 元'], ['执行位置', 'quote']]];
  const multiply = [inCalculate, [request, ['执行位置', 'calculate'], ['传入张数', '3']]];
  const multiplied = [inCalculate, [request, ['执行位置', 'calculate'], ['返回值', '20 × 3 = 60']]];

  const note = ['Note(明天见)', '明天见'];
  const post = ['请求', 'POST /notes'];
  const json = ['请求体', '{"text":"明天见"}'];
  const inserted = ['表中新增的 body', '明天见'];
  const saved = [[null, null], [post, inserted, ['响应体', '已保存']]];
  const session = ['S7.name', '小林'];
  const cookie = ['浏览器 Cookie', 'JSESSIONID=S7'];
  const loggedIn = [[null, null], [cookie, session, ['响应体', '已登录']]];
  const greeted = [[null, null], [cookie, session, ['响应体', '你好，小林']]];

  const books = [['2', '山海经'], ['7', '海底两万里'], ['9', '西游记']];
  const staff = ['最多 2 个线程', '24', '12', '24', '12'];
  const finished = [['饭钱', '已取出', '24'], ['汤钱', '已取出', '12']];
  const sql = '有库存才扣 1 份';
  const sold = [sql, '1', '0', null];
  const loading = ['加载中', '1', '1', null];
  const cached = [['1', '800 分', '1 次']];
  const served = [['1 → 800', null, null, null], cached];

  Object.assign(window.SNAPSHOTS, {
    get: {
      vars: [
        ['show', 'String', '场次'], ['count', 'int', '张数'],
        ['n', 'int', '计算方法收到的张数'], ['total', 'int', '总价（元）']
      ],
      panel: ['web', '买票请求与响应', ['位置', '内容']],
      frames: {
        1: [emptyQuote, [['启动时', '扫描控制器']]],
        2: [emptyQuote, [['控制器', 'TicketController']]],
        3: [emptyQuote, [request, ['匹配方法', 'quote']]],
        4: [emptyQuote, [request, ['准备参数', 'show、count']]],
        5: [['A', null, null, null], [request, ['路径中的场次', 'A']]],
        6: [args, [request, ['路径中的场次', 'A'], ['查询参数', 'count=3']]],
        '7.1': [args, [request, ['调用', 'calculate(3)']]],
        '7.2': multiply,
        '7.3': multiplied,
        '7.4': priceResult,
        7: priceResult,
        '8.1': [emptyQuote, [request, ['Spring 收到', 'A场共60元']]],
        '8.2': [emptyQuote, [request, ['HTTP 状态', '200'], ['响应体', 'A场共60元']]],
        8: quoteResult,
        9: quoteResult,
        10: multiply,
        11: multiplied,
        12: priceResult,
        13: quoteResult
      }
    },
    post: {
      vars: [['note', 'Note', '留言对象'], ['text', 'String', '留言内容']],
      panel: ['web', '从请求体到留言表', ['位置', '内容']],
      frames: {
        1: [[null, null], [['Note 的字段', 'text']]],
        '2.1': [[null, null], [post]],
        2: [[null, null], [post, json]],
        3: [['Note(明天见)', null], [post, json, ['Java 对象', 'Note(明天见)']]],
        4: [note, [post, json, ['取出文字', '明天见']]],
        5: [note, [post, ['目标列', 'note.body'], ['占位符', '?']]],
        '6.1': [note, [post, ['绑定的值', '明天见'], inserted]],
        6: [note, [post, inserted, ['影响行数', '1']]],
        '7.1': [[null, null], [post, inserted, ['方法返回', '已保存']]],
        7: saved,
        8: saved
      }
    },
    auth: {
      vars: [['s', 'HttpSession', '本次请求的会话'], ['name', 'String', '读出的昵称']],
      panel: ['web', '浏览器与服务器', ['位置', '内容']],
      frames: {
        1: [[null, null], [['请求', 'POST /welcome'], ['浏览器 Cookie', '尚无']]],
        2: [['S7', null], [['浏览器 Cookie', '尚无'], ['服务器会话', 'S7 · 空']]],
        3: [['S7', null], [['浏览器 Cookie', '尚无'], session]],
        '4.1': [[null, null], [['浏览器 Cookie', '尚无'], session, ['返回值', '已登录']]],
        4: loggedIn,
        5: loggedIn,
        6: [[null, null], [['请求', 'GET /me'], cookie, session]],
        7: [['S7', null], [cookie, session, ['找到会话', 'S7']]],
        8: [['S7', '小林'], [cookie, session, ['读取属性', 'name']]],
        '9.1': [[null, null], [cookie, session, ['返回值', '你好，小林']]],
        9: greeted,
        10: greeted
      }
    },
    index: {
      vars: [],
      panel: ['db', 'book 表与本次查询结果', ['id', 'title']],
      frames: {
        1: [[], []],
        2: [[], []],
        3: [[], []],
        4: [[], []],
        5: [[], []],
        6: [[], books],
        7: [[], [['未选取', '海底两万里']]],
        8: [[], books],
        '9.1': [[], [['2', '山海经'], ['7 ←', '海底两万里'], ['9', '西游记']]],
        9: [[], [books[1]]]
      }
    },
    pool: {
      vars: [
        ['pool', 'ExecutorService', '线程池'], ['a', 'Future<Integer>', '饭钱任务'],
        ['b', 'Future<Integer>', '汤钱任务'], ['rice', 'int', '饭钱'], ['soup', 'int', '汤钱']
      ],
      panel: ['thread', '线程池中的任务', ['任务', '进度', '计算']],
      frames: {
        1: [['最多 2 个线程', null, null, null, null], []],
        '2.1': [['最多 2 个线程', '已提交', null, null, null], [['饭钱', '已提交', '3 × 8']]],
        2: [['最多 2 个线程', '未取值', null, null, null], [['饭钱', '开始计算', '3 × 8']]],
        '3.1': [['最多 2 个线程', '未取值', '已提交', null, null], [['饭钱', '未取值', '3 × 8'], ['汤钱', '已提交', '2 × 6']]],
        3: [['最多 2 个线程', '未取值', '未取值', null, null], [['饭钱', '未取值', '3 × 8'], ['汤钱', '开始计算', '2 × 6']]],
        4: [['最多 2 个线程', '24', '未取值', '24', null], [finished[0], ['汤钱', '未取值', '2 × 6']]],
        5: [staff, finished],
        6: [staff, [...finished, ['合计', '已打印', '36']]],
        7: [[null, null, null, null, null], [['线程池', '已关闭', '完成 2 项']]]
      }
    },
    race: {
      vars: [
        ['sql', 'String', '更新语句'], ['a', 'Future<Integer>', '甲的更新行数'],
        ['b', 'Future<Integer>', '乙的更新行数'], ['total', 'int', '成功份数']
      ],
      panel: ['db', 'dish 表的库存变化', ['id', 'qty', '执行情况']],
      frames: {
        1: [[null, null, null, null], [['1', '1', '初始库存']]],
        2: [[sql, null, null, null], [['1', '1', '等待更新']]],
        3: [[sql, '已提交', null, null], [['1', '1', '甲已提交任务']]],
        '4.1': [[sql, '执行中', '已提交', null], [['1', '1', '甲检查 1 > 0']]],
        4: [[sql, '1', '已提交', null], [['1', '0', '甲更新 1 行']]],
        5: [[sql, '已提交', '已提交', null], [['1', '1', '两项任务已提交']]],
        '6.1': [[sql, '1', '执行中', null], [['1', '0', '乙检查 0 > 0']]],
        6: [sold, [['1', '0', '乙更新 0 行']]],
        '7.1': [sold, [['1', '0', '取到甲的 1']]],
        '7.2': [sold, [['1', '0', '取到乙的 0']]],
        7: [[sql, '1', '0', '1'], [['1', '0', '共售出 1 份']]]
      }
    },
    hot: {
      vars: [
        ['prices', 'Map<Integer, Integer>', '共享价格表'], ['id', 'int', '请求的菜品编号'],
        ['key', 'Integer', '加载时收到的编号'], ['value', 'int', '单价（分）']
      ],
      panel: ['cache', '共享缓存与数据库读取次数', ['编号', '缓存内容', '查库']],
      frames: {
        1: [[null, null, null, null], []],
        2: [['空表', null, null, null], []],
        3: [['空表', '1', null, null], [['1', '未缓存', '0 次']]],
        4: [loading, [['1', '加载中', '0 次']]],
        '5.1': [loading, [['1', '待写入', '1 次']]],
        5: [['1 → 800', '1', null, null], cached],
        6: [loading, [['1', '加载中', '0 次']]],
        7: [loading, [['1', '加载中', '1 次']]],
        8: [['1 → 800', '1', null, '800'], cached],
        9: served,
        10: served
      }
    }
  });
})();
