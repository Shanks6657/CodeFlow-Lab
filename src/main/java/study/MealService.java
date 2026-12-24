package study;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.jdbc.core.simple.JdbcClient;

@Service
public class MealService {
    // demo:service
    private final JdbcClient db;
    public MealService(JdbcClient db) { this.db = db; }

    record Dish(long id, String name, int cents) {}

    ResponseEntity<?> quote(long id, int qty) {
        var dish = db.sql("SELECT * FROM dish WHERE id=?")
                     .param(id).query(Dish.class).optional();
        if (dish.isEmpty())
            return ResponseEntity.status(404).body(Map.of("code","NO_DISH"));
        return ResponseEntity.ok(Map.of("dish", dish.get(),
            "totalCents", qty * dish.get().cents()));
    }
    // end

    // demo:insert
    ResponseEntity<?> place(long id, int qty) {
        int rows = db.sql("""
            INSERT INTO meal_order(dish_id,qty)
            SELECT id, ? FROM dish WHERE id=?
            """).params(qty,id).update();
        if (rows == 0)
            return ResponseEntity.status(404).body(Map.of("code","NO_DISH"));
        return ResponseEntity.status(201).body(Map.of(
            "code","CREATED","inserted",rows,"qty",qty));
    }
    // end
}
