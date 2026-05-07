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
import java.util.stream.Collectors;

@Slf4j
@Service
public class UserAiChatService {

    private final UserAiChatCacheService userAiChatCacheService;
    private final UserStatisticsService userStatisticsService;
    private final ChatClient chatClient;
    private final TaskExecutor taskExecutor;

    public UserAiChatService(
            UserAiChatCacheService userAiChatCacheService,
            UserStatisticsService userStatisticsService,
            ChatClient chatClient,
            @Qualifier("applicationTaskExecutor") TaskExecutor taskExecutor
    ) {
        this.userAiChatCacheService = userAiChatCacheService;
        this.userStatisticsService = userStatisticsService;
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

                String prompt = buildPrompt(stats);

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

    private String buildPrompt(GetUserStatisticsResponse stats) {

        String strengthList = stats.strength().isEmpty()
                ? "없음"
                : stats.strength().stream()
                        .map(info -> info.name())
                        .collect(Collectors.joining(", "));

        String focusList = stats.focus().isEmpty()
                ? "없음"
                : stats.focus().stream()
                        .map(info -> info.name())
                        .collect(Collectors.joining(", "));

        return String.format(
                """
                당신은 클라이밍 코치입니다. 아래 사용자의 클라이밍 통계를 바탕으로 한국어로 분석 피드백을 작성해주세요.

                [사용자 통계]
                - 총 완등 횟수: %d회
                - 이번 달 완등: %d회
                - 유형별 완등: pinch %d회, pocket %d회, crimp %d회, sloper %d회, balance %d회, dynamic %d회
                - 강점 유형: %s
                - 집중 필요 유형: %s

                친근하고 격려하는 톤으로 2~3문단으로 작성해주세요.
                """,
                stats.totalCount(),
                stats.monthlyCount(),
                stats.completedProblems().pinch(),
                stats.completedProblems().pocket(),
                stats.completedProblems().crimp(),
                stats.completedProblems().sloper(),
                stats.completedProblems().balance(),
                stats.completedProblems().dynamic(),
                strengthList,
                focusList
        );
    }
}
