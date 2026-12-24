package study;

import io.lettuce.core.RedisClient;
import io.lettuce.core.api.sync.RedisCommands;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class CacheLab {
    private final boolean live;
    private final JdbcTemplate db;
    CacheLab(@Value("${lab.redis:false}") boolean live, JdbcTemplate db) {
        this.live=live;
        this.db=db;
    }

    interface Cache {
        String get();
        void put(String value);
        void delete();
    }

    // demo:cache
    Map<String,Object> readTwice(Cache cache, String mode) {
        int reads=0;
        List<String> sources = new ArrayList<>();
        int price = 800;
        for (int i=0; i<2; i++) {
            if (i==1 && !mode.equals("hit")) {
                price=900; // 假设此时数据库已完成改价
                if (mode.equals("evict")) cache.delete();
            }
            String value=cache.get();
            if (value==null) {
                reads++;
                value=String.valueOf(price);
                cache.put(value);
                sources.add("MISS");
            } else sources.add("HIT");
        }
        return Map.of("dbReads",reads, "dbPrice",price,
            "shown",Integer.parseInt(cache.get()),"sources",sources,
            "engine",live ? "Redis" : "Java Map");
    }
    // end

    Map<String,Object> visit(String mode) {
        if (!live) return readTwice(new Cache() {
            final Map<String,String> map=new HashMap<>();
            public String get() { return map.get("dish:1"); }
            public void put(String value) { map.put("dish:1",value); }
            public void delete() { map.remove("dish:1"); }
        },mode);
        // demo:redis
        var client = RedisClient.create("redis://127.0.0.1:18739");
        String key="meal-lab:"+UUID.randomUUID()+":dish:1";
        try (var connection=client.connect()) {
            RedisCommands<String,String> redis=connection.sync();
            return readTwice(new Cache() {
                public String get() { return redis.get(key); }
                public void put(String value) { redis.setex(key,60,value); }
                public void delete() { redis.del(key); }
            },mode);
        } finally { client.shutdown(); }
        // end
    }

    // demo:lease
    Map<String,Object> lease(String mode) {
        var owners=new ConcurrentHashMap<String,String>();
        owners.putIfAbsent("dish:1","A");
        owners.remove("dish:1"); // 推演 A 的租约到期
        owners.putIfAbsent("dish:1","B");
        if (mode.equals("unsafe")) owners.remove("dish:1");
        else owners.remove("dish:1","A"); // 原子比较持有者并删除
        boolean third=owners.putIfAbsent("dish:1","C")==null;
        return Map.of("owner",owners.get("dish:1"),"thirdEntered",third);
    }
    // end

    // demo:hot
    Map<String,Object> hot(String mode, int users) throws Exception {
        var cache = new ConcurrentHashMap<Integer,Integer>();
        var misses = new CountDownLatch(users);
        var reads = new AtomicInteger();
        java.util.function.Function<Integer,Integer> load = id -> {
            reads.incrementAndGet();
            return db.queryForObject(
                "SELECT cents FROM dish WHERE id=?",Integer.class,id);
        };
        try (var pool=Executors.newVirtualThreadPerTaskExecutor()) {
            var jobs=new ArrayList<Future<Integer>>();
            for (int i=0; i<users; i++) jobs.add(pool.submit(() -> {
                Integer value=cache.get(1);
                if (value!=null) return value;
                Inventory.waitForReaders(misses);
                if (mode.equals("join"))
                    return cache.computeIfAbsent(1,load);
                value=load.apply(1);
                cache.put(1,value);
                return value;
            }));
            for (var job: jobs) job.get();
        }
        return Map.of("users",users,"dbReads",reads.get(),"cached",cache.get(1));
    }
    // end
}
