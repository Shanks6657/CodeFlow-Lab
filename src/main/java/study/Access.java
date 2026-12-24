package study;

import jakarta.servlet.http.*;
import java.util.*;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.*;

@RestController
class Access {
    // 仅限实验。角色由选择器模拟，不提供真实认证服务。
    @PostMapping("/api/demo/{role}")
    Map<String,String> setRole(@PathVariable String role, HttpServletRequest req) {
        var old=req.getSession(false);
        if (old!=null) old.invalidate();
        if (Set.of("staff","user").contains(role))
            req.getSession(true).setAttribute("role",role);
        return Map.of("role",role);
    }

    @GetMapping("/api/kitchen")
    Map<String,String> kitchen() { return Map.of("code","OK"); }
}

@Configuration
class WebConfig implements WebMvcConfigurer {
    // demo:auth
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new HandlerInterceptor() {
            @Override
            public boolean preHandle(HttpServletRequest req,
                  HttpServletResponse res, Object handler) throws Exception {
                HttpSession session = req.getSession(false);
                if (session == null) { res.sendError(401); return false; }
                if (!"staff".equals(session.getAttribute("role"))) {
                    res.sendError(403);
                    return false;
                }
                return true;
            }
        }).addPathPatterns("/api/kitchen");
    }
    // end
}
