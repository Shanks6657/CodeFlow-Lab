window.SOURCES = {
  "auth": {
    "file": "Access.java",
    "line": 29,
    "lines": [
      "@Override",
      "public void addInterceptors(InterceptorRegistry registry) {",
      "    registry.addInterceptor(new HandlerInterceptor() {",
      "        @Override",
      "        public boolean preHandle(HttpServletRequest req,",
      "              HttpServletResponse res, Object handler) throws Exception {",
      "            HttpSession session = req.getSession(false);",
      "            if (session == null) { res.sendError(401); return false; }",
      "            if (!\"staff\".equals(session.getAttribute(\"role\"))) {",
      "                res.sendError(403);",
      "                return false;",
      "            }",
      "            return true;",
      "        }",
      "    }).addPathPatterns(\"/api/kitchen\");",
      "}"
    ]
  },
  "cache": {
    "file": "CacheLab.java",
    "line": 28,
    "lines": [
      "Map<String,Object> readTwice(Cache cache, String mode) {",
      "    int reads=0;",
      "    List<String> sources = new ArrayList<>();",
      "    int price = 800;",
      "    for (int i=0; i<2; i++) {",
      "        if (i==1 && !mode.equals(\"hit\")) {",
      "            price=900; // 假设此时数据库已完成改价",
      "            if (mode.equals(\"evict\")) cache.delete();",
      "        }",
      "        String value=cache.get();",
      "        if (value==null) {",
      "            reads++;",
      "            value=String.valueOf(price);",
      "            cache.put(value);",
      "            sources.add(\"MISS\");",
      "        } else sources.add(\"HIT\");",
      "    }",
      "    return Map.of(\"dbReads\",reads, \"dbPrice\",price,",
      "        \"shown\",Integer.parseInt(cache.get()),\"sources\",sources,",
      "        \"engine\",live ? \"Redis\" : \"Java Map\");",
      "}"
    ]
  },
  "redis": {
    "file": "CacheLab.java",
    "line": 59,
    "lines": [
      "var client = RedisClient.create(\"redis://127.0.0.1:18739\");",
      "String key=\"meal-lab:\"+UUID.randomUUID()+\":dish:1\";",
      "try (var connection=client.connect()) {",
      "    RedisCommands<String,String> redis=connection.sync();",
      "    return readTwice(new Cache() {",
      "        public String get() { return redis.get(key); }",
      "        public void put(String value) { redis.setex(key,60,value); }",
      "        public void delete() { redis.del(key); }",
      "    },mode);",
      "} finally { client.shutdown(); }"
    ]
  },
  "lease": {
    "file": "CacheLab.java",
    "line": 73,
    "lines": [
      "Map<String,Object> lease(String mode) {",
      "    var owners=new ConcurrentHashMap<String,String>();",
      "    owners.putIfAbsent(\"dish:1\",\"A\");",
      "    owners.remove(\"dish:1\"); // 推演 A 的租约到期",
      "    owners.putIfAbsent(\"dish:1\",\"B\");",
      "    if (mode.equals(\"unsafe\")) owners.remove(\"dish:1\");",
      "    else owners.remove(\"dish:1\",\"A\"); // 原子比较持有者并删除",
      "    boolean third=owners.putIfAbsent(\"dish:1\",\"C\")==null;",
      "    return Map.of(\"owner\",owners.get(\"dish:1\"),\"thirdEntered\",third);",
      "}"
    ]
  },
  "hot": {
    "file": "CacheLab.java",
    "line": 86,
    "lines": [
      "Map<String,Object> hot(String mode, int users) throws Exception {",
      "    var cache = new ConcurrentHashMap<Integer,Integer>();",
      "    var misses = new CountDownLatch(users);",
      "    var reads = new AtomicInteger();",
      "    java.util.function.Function<Integer,Integer> load = id -> {",
      "        reads.incrementAndGet();",
      "        return db.queryForObject(",
      "            \"SELECT cents FROM dish WHERE id=?\",Integer.class,id);",
      "    };",
      "    try (var pool=Executors.newVirtualThreadPerTaskExecutor()) {",
      "        var jobs=new ArrayList<Future<Integer>>();",
      "        for (int i=0; i<users; i++) jobs.add(pool.submit(() -> {",
      "            Integer value=cache.get(1);",
      "            if (value!=null) return value;",
      "            Inventory.waitForReaders(misses);",
      "            if (mode.equals(\"join\"))",
      "                return cache.computeIfAbsent(1,load);",
      "            value=load.apply(1);",
      "            cache.put(1,value);",
      "            return value;",
      "        }));",
      "        for (var job: jobs) job.get();",
      "    }",
      "    return Map.of(\"users\",users,\"dbReads\",reads.get(),\"cached\",cache.get(1));",
      "}"
    ]
  },
  "pool": {
    "file": "Experiments.java",
    "line": 70,
    "lines": [
      "Map<String,Object> pool(String mode) throws Exception {",
      "    int count = mode.equals(\"burst\") ? 8 : 3;",
      "    var gate = new CountDownLatch(1);",
      "    var done = new AtomicInteger();",
      "    var pool = new ThreadPoolExecutor(2, 3, 30, TimeUnit.SECONDS,",
      "        new ArrayBlockingQueue<>(2), new ThreadPoolExecutor.AbortPolicy());",
      "    int rejected=0;",
      "    try {",
      "        for (int i=0; i<count; i++) {",
      "            try {",
      "                pool.execute(() -> {",
      "                    try { gate.await(); done.incrementAndGet(); }",
      "                    catch (InterruptedException e) { Thread.currentThread().interrupt(); }",
      "                });",
      "            } catch (RejectedExecutionException e) { rejected++; }",
      "        }",
      "        int waiting=pool.getQueue().size();",
      "        int workers=pool.getPoolSize();",
      "        gate.countDown();",
      "        pool.shutdown();",
      "        pool.awaitTermination(3,TimeUnit.SECONDS);",
      "        return Map.of(\"workers\",workers,\"waiting\",waiting,",
      "            \"rejected\",rejected,\"finished\",done.get());",
      "    } finally { gate.countDown(); pool.shutdownNow(); }",
      "}"
    ]
  },
  "mq": {
    "file": "Experiments.java",
    "line": 98,
    "lines": [
      "Map<String,Object> queue(String mode) {",
      "    var queue = new ArrayBlockingQueue<String>(4);",
      "    queue.add(\"order-7\");",
      "    var seen = new HashSet<String>();",
      "    int delivered=0, notified=0;",
      "    while (!queue.isEmpty()) {",
      "        String eventId=queue.remove();",
      "        delivered++;",
      "        if (mode.equals(\"unsafe\") || seen.add(eventId)) notified++;",
      "        // 模拟第一次消费后 ACK 丢失，代理重新投递。",
      "        if (delivered==1 && !mode.equals(\"once\")) queue.add(eventId);",
      "    }",
      "    return Map.of(\"delivered\",delivered,\"notified\",notified,",
      "        \"duplicates\",delivered-notified);",
      "}"
    ]
  },
  "rollback": {
    "file": "Inventory.java",
    "line": 15,
    "lines": [
      "@Transactional",
      "public void order(boolean fail) {",
      "    deduct(fail);",
      "}",
      "",
      "// 对照组。经外部调用本方法时没有事务。",
      "public void deduct(boolean fail) {",
      "    db.update(\"UPDATE inventory SET stock=stock-1 WHERE id=1\");",
      "    if (fail) throw new IllegalStateException(\"模拟写单失败\");",
      "    db.update(\"INSERT INTO ticket(buyer) VALUES(1)\");",
      "}"
    ]
  },
  "race": {
    "file": "Inventory.java",
    "line": 29,
    "lines": [
      "@Transactional",
      "public boolean compete(int buyer, String mode, CountDownLatch read) {",
      "    if (mode.equals(\"lock\")) return locked(buyer);",
      "    int stock = number(\"SELECT stock FROM inventory WHERE id=1\");",
      "    int rev = number(\"SELECT rev FROM inventory WHERE id=1\");",
      "    // 教学屏障。让所有线程都读到初始快照，再一起写。",
      "    waitForReaders(read);",
      "    if (stock < 1) return false;",
      "    if (mode.equals(\"unsafe\")) {",
      "        db.update(\"UPDATE inventory SET stock=? WHERE id=1\", stock-1);",
      "    } else {",
      "        int rows = db.update(\"\"\"",
      "            UPDATE inventory SET stock=stock-1, rev=rev+1",
      "            WHERE id=1 AND stock>0 AND rev=?",
      "            \"\"\", rev);",
      "        if (rows != 1) return false;",
      "    }",
      "    db.update(\"INSERT INTO ticket(buyer) VALUES(?)\", buyer);",
      "    return true;",
      "}"
    ]
  },
  "lock": {
    "file": "Inventory.java",
    "line": 52,
    "lines": [
      "// 在 compete 的事务内执行，提交后才释放行锁。",
      "private boolean locked(int buyer) {",
      "    int stock = number(",
      "        \"SELECT stock FROM inventory WHERE id=1 FOR UPDATE\");",
      "    if (stock < 1) return false;",
      "    db.update(\"UPDATE inventory SET stock=stock-1 WHERE id=1\");",
      "    db.update(\"INSERT INTO ticket(buyer) VALUES(?)\", buyer);",
      "    return true;",
      "}"
    ]
  },
  "outbox": {
    "file": "Inventory.java",
    "line": 77,
    "lines": [
      "@Transactional",
      "public void saveWithEvent(boolean fail) {",
      "    db.update(\"INSERT INTO ticket(buyer) VALUES(1)\");",
      "    db.update(\"INSERT INTO outbox VALUES(7,'出餐提醒',false)\");",
      "    if (fail) throw new IllegalStateException(\"模拟事务中断\");",
      "}",
      "",
      "// 独立于生产事务。用事件编号唯一约束保护消费结果。",
      "public void deliver(boolean loseAck) {",
      "    if (number(\"SELECT COUNT(*) FROM outbox WHERE sent=false\") == 0)",
      "        return;",
      "    try {",
      "        db.update(\"INSERT INTO notice VALUES(7,'出餐提醒')\");",
      "    } catch (org.springframework.dao.DuplicateKeyException duplicate) {",
      "        // 这个事件已有落库结果，无需重复写入。",
      "    }",
      "    if (!loseAck) db.update(\"UPDATE outbox SET sent=true WHERE event_id=7\");",
      "}"
    ]
  },
  "index": {
    "file": "Lookup.java",
    "line": 15,
    "lines": [
      "String sql = mode.equals(\"key\")",
      "    ? \"SELECT * FROM dish WHERE id=1\"",
      "    : \"SELECT * FROM dish WHERE name='番茄炒蛋饭'\";",
      "String plan = db.queryForObject(\"EXPLAIN \" + sql, String.class);",
      "var rows = db.queryForList(sql);",
      "return Map.of(\"sql\",sql, \"plan\",plan, \"matched\",rows.size());"
    ]
  },
  "get": {
    "file": "MealController.java",
    "line": 20,
    "lines": [
      "@GetMapping(\"/dishes/{id}\")",
      "public ResponseEntity<?> detail(@PathVariable long id,",
      "            @RequestParam(defaultValue=\"1\") int qty) {",
      "    if (qty < 1 || qty > 5)",
      "        return ResponseEntity.badRequest().body(Map.of(\"code\",\"BAD_QTY\"));",
      "    return service.quote(id, qty);",
      "}"
    ]
  },
  "post": {
    "file": "MealController.java",
    "line": 30,
    "lines": [
      "public record Order(@NotNull Long dishId,",
      "    @NotNull @Min(1) @Max(5) Integer qty) {}",
      "",
      "@PostMapping(\"/orders\")",
      "public ResponseEntity<?> create(@Valid @RequestBody Order body) {",
      "    return service.place(body.dishId(), body.qty());",
      "}",
      "",
      "@ExceptionHandler(MethodArgumentNotValidException.class)",
      "public ResponseEntity<?> invalid() {",
      "    return ResponseEntity.badRequest().body(Map.of(",
      "        \"code\",\"BAD_INPUT\",\"message\",\"需要菜品编号和 1 至 5 份的整数数量\"));",
      "}"
    ]
  },
  "service": {
    "file": "MealService.java",
    "line": 11,
    "lines": [
      "private final JdbcClient db;",
      "public MealService(JdbcClient db) { this.db = db; }",
      "",
      "record Dish(long id, String name, int cents) {}",
      "",
      "ResponseEntity<?> quote(long id, int qty) {",
      "    var dish = db.sql(\"SELECT * FROM dish WHERE id=?\")",
      "                 .param(id).query(Dish.class).optional();",
      "    if (dish.isEmpty())",
      "        return ResponseEntity.status(404).body(Map.of(\"code\",\"NO_DISH\"));",
      "    return ResponseEntity.ok(Map.of(\"dish\", dish.get(),",
      "        \"totalCents\", qty * dish.get().cents()));",
      "}"
    ]
  },
  "insert": {
    "file": "MealService.java",
    "line": 27,
    "lines": [
      "ResponseEntity<?> place(long id, int qty) {",
      "    int rows = db.sql(\"\"\"",
      "        INSERT INTO meal_order(dish_id,qty)",
      "        SELECT id, ? FROM dish WHERE id=?",
      "        \"\"\").params(qty,id).update();",
      "    if (rows == 0)",
      "        return ResponseEntity.status(404).body(Map.of(\"code\",\"NO_DISH\"));",
      "    return ResponseEntity.status(201).body(Map.of(",
      "        \"code\",\"CREATED\",\"inserted\",rows,\"qty\",qty));",
      "}"
    ]
  }
};
