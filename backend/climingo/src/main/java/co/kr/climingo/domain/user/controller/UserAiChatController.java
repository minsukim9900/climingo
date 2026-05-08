package co.kr.climingo.domain.user.controller;

import co.kr.climingo.domain.user.service.UserAiChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserAiChatController {

    private final UserAiChatService userAiChatService;

    @GetMapping(value = "/ai-chat/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter getAiChatStream(@AuthenticationPrincipal Long userId) {

        return userAiChatService.streamAiChat(userId);
    }
}
