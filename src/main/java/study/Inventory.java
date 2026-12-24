package study;

import org.springframework.stereotype.Service;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

@Service
public class Inventory {
    private final JdbcTemplate db;
    public Inventory(JdbcTemplate db) { this.db = db; }

    // demo:rollback
    @Transactional
    public void order(boolean fail) {
        deduct(fail);
    }

    // 对照组。经外部调用本方法时没有事务。
    public void deduct(boolean fail) {
        db.update("UPDATE inventory SET stock=stock-1 WHERE id=1");
        if (fail) throw new IllegalStateException("模拟写单失败");
        db.update("INSERT INTO ticket(buyer) VALUES(1)");
    }
    // end

    // demo:race
    @Transactional
    public boolean compete(int buyer, String mode, CountDownLatch read) {
        if (mode.equals("lock")) return locked(buyer);
        int stock = number("SELECT stock FROM inventory WHERE id=1");
        int rev = number("SELECT rev FROM inventory WHERE id=1");
        // 教学屏障。让所有线程都读到初始快照，再一起写。
        waitForReaders(read);
        if (stock < 1) return false;
        if (mode.equals("unsafe")) {
            db.update("UPDATE inventory SET stock=? WHERE id=1", stock-1);
        } else {
            int rows = db.update("""
                UPDATE inventory SET stock=stock-1, rev=rev+1
                WHERE id=1 AND stock>0 AND rev=?
                """, rev);
            if (rows != 1) return false;
        }
        db.update("INSERT INTO ticket(buyer) VALUES(?)", buyer);
        return true;
    }
    // end

    // demo:lock
    // 在 compete 的事务内执行，提交后才释放行锁。
    private boolean locked(int buyer) {
        int stock = number(
            "SELECT stock FROM inventory WHERE id=1 FOR UPDATE");
        if (stock < 1) return false;
        db.update("UPDATE inventory SET stock=stock-1 WHERE id=1");
        db.update("INSERT INTO ticket(buyer) VALUES(?)", buyer);
        return true;
    }
    // end

    public int number(String sql) { return db.queryForObject(sql, Integer.class); }

    static void waitForReaders(CountDownLatch read) {
        read.countDown();
        try {
            if (!read.await(5, TimeUnit.SECONDS))
                throw new IllegalStateException("等待其他请求超时");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }

    // demo:outbox
    @Transactional
    public void saveWithEvent(boolean fail) {
        db.update("INSERT INTO ticket(buyer) VALUES(1)");
        db.update("INSERT INTO outbox VALUES(7,'出餐提醒',false)");
        if (fail) throw new IllegalStateException("模拟事务中断");
    }

    // 独立于生产事务。用事件编号唯一约束保护消费结果。
    public void deliver(boolean loseAck) {
        if (number("SELECT COUNT(*) FROM outbox WHERE sent=false") == 0)
            return;
        try {
            db.update("INSERT INTO notice VALUES(7,'出餐提醒')");
        } catch (org.springframework.dao.DuplicateKeyException duplicate) {
            // 这个事件已有落库结果，无需重复写入。
        }
        if (!loseAck) db.update("UPDATE outbox SET sent=true WHERE event_id=7");
    }
    // end
}
