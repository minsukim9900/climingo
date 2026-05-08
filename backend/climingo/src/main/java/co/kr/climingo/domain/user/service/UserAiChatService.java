package co.kr.climingo.domain.user.service;

import co.kr.climingo.domain.user.dto.response.ConnectAiChatResponse;
import co.kr.climingo.domain.user.dto.response.GetCachedAiChatResponse;
import co.kr.climingo.domain.user.dto.response.GetUserStatisticsResponse;
import co.kr.climingo.domain.user.dto.response.StartAiChatResponse;
import co.kr.climingo.domain.user.dto.response.StreamAiChatChunkResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.task.TaskExecutor;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicBoolean;

@Slf4j
@Service
public class UserAiChatService {

    private final UserAiChatCacheService userAiChatCacheService;
    private final UserStatisticsService userStatisticsService;
    private final UserAiChatPromptBuilder promptBuilder;
    private final ChatClient chatClient;
    private final TaskExecutor taskExecutor;

    public UserAiChatService(
            UserAiChatCacheService userAiChatCacheService,
            UserStatisticsService userStatisticsService,
            UserAiChatPromptBuilder promptBuilder,
            ChatClient chatClient,
            @Qualifier("applicationTaskExecutor") TaskExecutor taskExecutor
    ) {
        this.userAiChatCacheService = userAiChatCacheService;
        this.userStatisticsService = userStatisticsService;
        this.promptBuilder = promptBuilder;
        this.chatClient = chatClient;
        this.taskExecutor = taskExecutor;
    }

    public SseEmitter streamAiChat(Long userId) {

        SseEmitter emitter = new SseEmitter(180_000L);
        AtomicBoolean cancelled = new AtomicBoolean(false);

        emitter.onCompletion(() -> cancelled.set(true));
        emitter.onError(e -> cancelled.set(true));
        emitter.onTimeout(() -> emitter.complete());

        taskExecutor.execute(() -> {
            try {
                emitter.send(SseEmitter.event()
                        .name("connected")
                        .data(new ConnectAiChatResponse("SSE connected")));

                Optional<GetCachedAiChatResponse> cachedOptional = userAiChatCacheService.findCache(userId);

                if (cachedOptional.isPresent()) {
                    emitter.send(SseEmitter.event()
                            .name("cached")
                            .data(cachedOptional.get()));
                    emitter.complete();

                    return;
                }

                emitter.send(SseEmitter.event()
                        .name("started")
                        .data(new StartAiChatResponse("AI chat generation started")));

                GetUserStatisticsResponse stats = userStatisticsService.findUserStatistics(userId);

                String prompt = promptBuilder.build(stats);

                StringBuilder fullContent = new StringBuilder();

                chatClient.prompt()
                        .user(prompt)
                        .stream()
                        .content()
                        .doOnNext(chunk -> {
                            if (cancelled.get()) {
                                return;
                            }

                            fullContent.append(chunk);

                            try {
                                emitter.send(SseEmitter.event()
                                        .name("chunk")
                                        .data(new StreamAiChatChunkResponse(chunk)));
                            } catch (IOException e) {
                                throw new RuntimeException(e);
                            }
                        })
                        .blockLast();

                userAiChatCacheService.saveCache(userId, fullContent.toString());

                emitter.complete();
            } catch (Exception e) {
                try {
                    emitter.send(SseEmitter.event()
                            .name("error")
                            .data(Map.of("message", e.getMessage() != null ? e.getMessage() : "서버 오류가 발생했습니다.")));
                } catch (Exception ignored) {
                }
                emitter.completeWithError(e);
            }
        });

        return emitter;
    }

}
