package study;

import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
public class Lookup {
    private final JdbcTemplate db;
    Lookup(JdbcTemplate db) { this.db=db; }

    @GetMapping("/api/lookup/{mode}")
    public Map<String,Object> lookup(@PathVariable String mode) {
        // demo:index
        String sql = mode.equals("key")
            ? "SELECT * FROM dish WHERE id=1"
            : "SELECT * FROM dish WHERE name='番茄炒蛋饭'";
        String plan = db.queryForObject("EXPLAIN " + sql, String.class);
        var rows = db.queryForList(sql);
        return Map.of("sql",sql, "plan",plan, "matched",rows.size());
        // end
    }
}
