package study;

import java.util.List;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** 仅在本机演示一条详情响应。两个查看者都是虚构的，演示头只选择样例。 */
@RestController
public class ErrandPreview {
    record Card(String id, String title, String status, String type, String rewardCents,
                int slotTotal, int slotTaken, String publisherId, String grabberId, int round,
                String role, List<String> availableActions) {}
    record Reply(String code, String message, Card data) {}

    @GetMapping("/api/errands/{id}")
    Reply detail(@PathVariable String id,
                 @RequestHeader(name = "X-Lab-Viewer", defaultValue = "42") String viewer) {
        if (!Set.of("42", "7").contains(viewer)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        if (!"123".equals(id)) {
            return new Reply("ERRAND_NOT_FOUND", "任务不存在", null);
        }

        boolean publisher = "7".equals(viewer);
        Card card = new Card(id, "帮取快递", "PUBLISHED", "DELIVERY", "850",
                1, 0, "7", "-1", 0,
                publisher ? "PUBLISHER" : "VIEWER", List.of(publisher ? "CANCEL" : "GRAB"));
        return new Reply("OK", "成功", card);
    }
}
