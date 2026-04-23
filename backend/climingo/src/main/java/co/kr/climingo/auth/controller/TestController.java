package co.kr.climingo.auth.controller;

import co.kr.climingo.common.response.ResponseBody;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Slf4j
public class TestController {

    @GetMapping("/test")
    private ResponseBody<Long> test(@AuthenticationPrincipal Long userId) {
        log.info("userId: {}", userId);
        return ResponseBody.success(userId);
    }
}
