'use strict';
// 同一套课程清单供目录、关系图、课程页和前后导航使用，保留已有短链接。
const catalog=[
 ['web','Java Web 与 Spring','从网页请求到业务方法','route','get post dto valid advice di layers config aop auth interceptor jwt'],
 ['db','MySQL 与持久化','查表、索引和事务','db','jdbc rowmap mybatis join index cover plan tx springtx mvcc rowlock optimistic'],
 ['redis','Redis','键值、缓存和并发控制','layers','cache counter hash list set rank aside invalidate miss burst limit lease'],
 ['concurrency','Java 并发','线程、锁和任务调度','cpu','start sync reentrant visible cas local pool capacity future latch race hot'],
 ['mq','消息队列','投递、确认与可靠处理','box','mq routing confirm durable ackonce retry delay outbox'],
 ['front','前端与联调','跟着 Campus Dash 的一份快递任务，读懂 React 页面如何请求 Java 接口，再动手验收 AI 写的按钮。','screen','publishui squareui detailui fetchui grabui freshui']
].map(([id,title,desc,art,ids])=>({id,title,desc,art,ids:ids.split(' ')}));
const originalQA={
 get:['路径参数和查询参数有什么区别？','/tickets/A 中的 A 是路径的一部分，用 @PathVariable 接收。?count=3 是查询参数，用 @RequestParam 接收。这里场次定位资源，张数决定怎样计算。'],
 post:['@RequestBody 如何把 JSON 变成 Java 对象？','Spring MVC 依据请求体的媒体类型和目标参数类型选消息转换器。这里把 text 字段读进 Note 对象，再把对象交给方法。写数据库是方法之后做的事情。'],
 auth:['Cookie 和 Session 各保存什么？','Cookie 由浏览器保存并按规则随请求带回，Session 由服务端管理。常见做法是让 Cookie 携带会话编号，服务端依据编号取回用户信息。'],
 index:['按 InnoDB 主键查书名要回表吗？','这里直接查聚簇索引，叶子节点就有整条记录。用二级索引且所需列没有全部被覆盖时，才可能再按主键查聚簇索引。'],
 tx:['执行 UPDATE 就算事务提交了吗？','显式事务里，当前连接可以读到自己的修改。COMMIT 才提交，ROLLBACK 可以撤销这笔事务中的修改。没有显式事务时，还要看连接的自动提交设置。'],
 rowlock:['FOR UPDATE 会锁整张表吗？','锁的范围与索引、条件和隔离级别有关。这里在事务内用已有主键等值定位，锁住命中的索引记录。范围查询或扫描更多记录时，锁的范围可能更大。'],
 pool:['submit 和 get 分别在做什么？','submit 提交任务并返回 Future，工作线程在调度后执行任务。get 读取结果，还没完成就会等待。先提交两项任务再取结果，才给它们留下并行执行的机会。'],
 race:['怎么让两个并发请求只扣一份库存？','把库存大于 0 的判断放进同一条扣减 SQL，由数据库保证这次条件更新的原子性。检查影响行数，只有更新成功的请求才能继续写订单。'],
 hot:['为什么相同键只加载一次？','同一 ConcurrentHashMap 对该键原子地完成缺值计算与写入。这里第一次查询成功且返回非空，缓存也没有被清掉。它只协调当前进程，耗时加载还可能影响其他更新。'],
 cache:['Redis 和 Java 客户端如何分工？','Redis 是独立运行的键值数据库，常用数据在内存中。Lettuce 在 Java 里把方法调用编码成命令，通过连接发送给 Redis，再把响应解码成返回值。'],
 aside:['旁路缓存的读流程是什么？','应用先查缓存，命中就直接返回。没命中则查数据库，把查到的数据写回缓存并设置过期时间，再返回。缓存到期不会删除原始记录。'],
 lease:['为什么解锁需要验证持有者？','租约到期后别的请求可能已经拿到锁。把唯一令牌的比较和删除放进同一个 Lua 脚本，避免误删新锁。租约超时后旧任务仍可能运行，重要写入还需版本校验。'],
 mq:['消费者 ACK 和生产者确认各说明什么？','消费者 ACK 告诉队列这次投递已经处理完。生产者确认由消息服务发给生产者，说明发送侧的处理结果。两边的确认不能互相替代。'],
 outbox:['订单落库后为什么还要写发件箱？','把订单与待发事件放在同一笔本地事务里，提交成功就留下一条可恢复的发送任务。投递器负责重试和更新状态，重复投递由消费端幂等处理。']
};
for(const lesson of window.COURSE)lesson.qa=originalQA[lesson.id];
const unitTerms=new Map();
window.unit=function(def){
 const {module,id,vars,panel,routes={},terms={},lines,...info}=def;
 const group=catalog.find(g=>g.id===module);
 if(!group||!group.ids.includes(id)||window.SNAPSHOTS[id])throw Error('课程编号不匹配 '+id);
 const frames={};
 const courseLines=lines.map((row,i)=>{
   if(row.length!==10)throw Error(id+' 第 '+(i+1)+' 行的状态不完整');
   frames[i+1]=row.slice(8);
   return row.slice(0,8);
 });
 window.ROUTES[id]={};
 for(const [n,steps] of Object.entries(routes)){
   window.ROUTES[id][n]=steps.map((step,i)=>{
     if(i<steps.length-1)frames[n+'.'+(i+1)]=step.slice(4);
     return step.slice(0,4);
   });
 }
 window.SNAPSHOTS[id]={vars,panel,frames};
 unitTerms.set(id,{terms,vars,lines,language:info.file.split('.').pop().toLowerCase()});
 window.COURSE.push({...info,id,group:group.title,lines:courseLines});
};
