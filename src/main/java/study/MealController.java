package study;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.MethodArgumentNotValidException;

@RestController
@RequestMapping("/api")
public class MealController {
    private final MealService service;
    public MealController(MealService service) { this.service = service; }

    @GetMapping("/ready")
    public String ready() { return "meal-lab"; }

    // demo:get
    @GetMapping("/dishes/{id}")
    public ResponseEntity<?> detail(@PathVariable long id,
                @RequestParam(defaultValue="1") int qty) {
        if (qty < 1 || qty > 5)
            return ResponseEntity.badRequest().body(Map.of("code","BAD_QTY"));
        return service.quote(id, qty);
    }
    // end

    // demo:post
    public record Order(@NotNull Long dishId,
        @NotNull @Min(1) @Max(5) Integer qty) {}

    @PostMapping("/orders")
    public ResponseEntity<?> create(@Valid @RequestBody Order body) {
        return service.place(body.dishId(), body.qty());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> invalid() {
        return ResponseEntity.badRequest().body(Map.of(
            "code","BAD_INPUT","message","需要菜品编号和 1 至 5 份的整数数量"));
    }
    // end
}
