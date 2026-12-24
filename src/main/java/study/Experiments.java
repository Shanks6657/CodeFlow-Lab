package study;

import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
public class Experiments {
    private final Inventory inventory;
    private final JdbcTemplate db;
    private final CacheLab cache;
    public Experiments(Inventory inventory, JdbcTemplate db, CacheLab cache) {
        this.inventory=inventory;
        this.db=db;
        this.cache=cache;
    }

    // 每次从一份库存建模，不同浏览器请求排队，实验内部的线程仍并行运行。
    @PostMapping("/api/lab/{topic}/{mode}")
    public synchronized Map<String,Object> run(@PathVariable String topic,
          @PathVariable String mode, @RequestParam(defaultValue="4") int users) throws Exception {
        if (users < 2 || users > 12) throw new IllegalArgumentException("并发数应在 2–12 之间");
        if (topic.equals("pool")) return pool(mode);
        if (topic.equals("mq")) return queue(mode);
        if (topic.equals("cache")) return cache.visit(mode);
        if (topic.equals("hot")) return cache.hot(mode, users);
        if (topic.equals("lease")) return cache.lease(mode);
        if (!Set.of("tx","race","outbox").contains(topic))
            throw new IllegalArgumentException("未知实验");
        db.update("UPDATE inventory SET stock=1,rev=0 WHERE id=1");
        db.update("DELETE FROM ticket");
        db.update("DELETE FROM outbox");
        db.update("DELETE FROM notice");
        var data=new LinkedHashMap<String,Object>();
        if (topic.equals("tx")) {
            try {
                if (mode.equals("none")) inventory.deduct(true);
                else inventory.order(mode.equals("fail"));
            } catch (IllegalStateException failure) { data.put("exception",failure.getMessage()); }
        } else if (topic.equals("race")) {
            var readers = new CountDownLatch(users);
            try (var tasks = Executors.newVirtualThreadPerTaskExecutor()) {
                var winners = new ArrayList<Future<Boolean>>();
                for (int i=1; i<=users; i++) {
                    int buyer=i;
                    winners.add(tasks.submit(() -> inventory.compete(buyer,mode,readers)));
                }
                for (var result : winners) result.get();
            }
            data.put("buyers",db.queryForList("SELECT buyer FROM ticket",Integer.class));
            data.put("users",users);
        } else {
            try { inventory.saveWithEvent(mode.equals("fail")); }
            catch (IllegalStateException failure) { data.put("exception",failure.getMessage()); }
            if (mode.equals("retry")) {
                inventory.deliver(true);
                inventory.deliver(false);
            }
            data.put("pending",inventory.number("SELECT COUNT(*) FROM outbox WHERE sent=false"));
            data.put("notices",inventory.number("SELECT COUNT(*) FROM notice"));
        }
        data.put("stock",inventory.number("SELECT stock FROM inventory WHERE id=1"));
        data.put("orders",inventory.number("SELECT COUNT(*) FROM ticket"));
        return data;
    }

    // demo:pool
    Map<String,Object> pool(String mode) throws Exception {
        int count = mode.equals("burst") ? 8 : 3;
        var gate = new CountDownLatch(1);
        var done = new AtomicInteger();
        var pool = new ThreadPoolExecutor(2, 3, 30, TimeUnit.SECONDS,
            new ArrayBlockingQueue<>(2), new ThreadPoolExecutor.AbortPolicy());
        int rejected=0;
        try {
            for (int i=0; i<count; i++) {
                try {
                    pool.execute(() -> {
                        try { gate.await(); done.incrementAndGet(); }
                        catch (InterruptedException e) { Thread.currentThread().interrupt(); }
                    });
                } catch (RejectedExecutionException e) { rejected++; }
            }
            int waiting=pool.getQueue().size();
            int workers=pool.getPoolSize();
            gate.countDown();
            pool.shutdown();
            pool.awaitTermination(3,TimeUnit.SECONDS);
            return Map.of("workers",workers,"waiting",waiting,
                "rejected",rejected,"finished",done.get());
        } finally { gate.countDown(); pool.shutdownNow(); }
    }
    // end

    // demo:mq
    Map<String,Object> queue(String mode) {
        var queue = new ArrayBlockingQueue<String>(4);
        queue.add("order-7");
        var seen = new HashSet<String>();
        int delivered=0, notified=0;
        while (!queue.isEmpty()) {
            String eventId=queue.remove();
            delivered++;
            if (mode.equals("unsafe") || seen.add(eventId)) notified++;
            // 模拟第一次消费后 ACK 丢失，代理重新投递。
            if (delivered==1 && !mode.equals("once")) queue.add(eventId);
        }
        return Map.of("delivered",delivered,"notified",notified,
            "duplicates",delivered-notified);
    }
    // end
}
