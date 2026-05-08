package co.kr.climingo.domain.user.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.user.dto.response.GetCachedAiChatResponse;
import co.kr.climingo.domain.user.dto.response.GetUserStatisticsResponse;
import co.kr.climingo.domain.user.dto.response.ProblemTypeCountsResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.core.task.TaskExecutor;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import reactor.core.publisher.Flux;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.never;

@ExtendWith(MockitoExtension.class)
class UserAiChatServiceTest {

    @InjectMocks
    private UserAiChatService userAiChatService;

    @Mock
    private UserAiChatCacheService userAiChatCacheService;

    @Mock
    private UserStatisticsService userStatisticsService;

    @Mock
    private UserAiChatPromptBuilder promptBuilder;

    @Mock
    private ChatClient chatClient;

    @Mock
    private ChatClient.StreamResponseSpec streamResponseSpec;

    @Mock
    private ChatClient.ChatClientRequestSpec requestSpec;

    @Mock
    private TaskExecutor taskExecutor;

    @Mock
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUpSynchronousExecutor() {

        doAnswer(invocation -> {
            ((Runnable) invocation.getArgument(0)).run();
            return null;
        }).when(taskExecutor).execute(any(Runnable.class));
    }

    @Nested
    @DisplayName("streamAiChat 메서드 - 캐시 히트")
    class StreamAiChatCacheHitTest {

        @Test
        @DisplayName("캐시가 존재하면 chatClient를 호출하지 않고 SseEmitter를 반환한다")
        void givenCacheExists_whenStreamAiChat_thenReturnsSseEmitterWithoutLlmCall() {

            // given
            Long userId = 1L;
            GetCachedAiChatResponse cachedResponse = new GetCachedAiChatResponse("핀치 그립이 강점", "2026-05-07T09:00:00");

            given(userAiChatCacheService.findCache(userId)).willReturn(Optional.of(cachedResponse));

            // when
            SseEmitter emitter = userAiChatService.streamAiChat(userId);

            // then
            assertThat(emitter).isNotNull();
            then(userAiChatCacheService).should().findCache(userId);
            then(chatClient).should(never()).prompt();
        }
    }

    @Nested
    @DisplayName("streamAiChat 메서드 - 캐시 미스, LLM 스트리밍 성공")
    class StreamAiChatCacheMissTest {

        @Test
        @DisplayName("캐시가 없으면 LLM 스트리밍 후 cacheService.saveCache가 호출된다")
        void givenCacheEmpty_whenStreamAiChat_thenSavesCacheWithFullContent() {

            // given
            Long userId = 1L;
            ProblemTypeCountsResponse completedProblems = new ProblemTypeCountsResponse(0L, 0L, 0L, 0L, 0L, 0L);
            GetUserStatisticsResponse stats = new GetUserStatisticsResponse(
                    "testUser", 0L, 0L, completedProblems, List.of(), List.of(), null, null, true
            );

            given(userAiChatCacheService.findCache(userId)).willReturn(Optional.empty());
            given(userStatisticsService.findUserStatistics(userId)).willReturn(stats);
            given(promptBuilder.build(stats)).willReturn("테스트 프롬프트");

            given(chatClient.prompt()).willReturn(requestSpec);
            given(requestSpec.user(anyString())).willReturn(requestSpec);
            given(requestSpec.stream()).willReturn(streamResponseSpec);
            given(streamResponseSpec.content()).willReturn(Flux.just("핀치 ", "그립이 ", "강점"));

            // when
            SseEmitter emitter = userAiChatService.streamAiChat(userId);

            // then
            assertThat(emitter).isNotNull();
            then(userAiChatCacheService).should().saveCache(eq(userId), eq("핀치 그립이 강점"));
        }
    }

    @Nested
    @DisplayName("streamAiChat 메서드 - 사용자 없음")
    class StreamAiChatUserNotFoundTest {

        @Test
        @DisplayName("사용자가 존재하지 않으면 캐시 저장 및 chatClient 호출 없이 SseEmitter를 반환한다")
        void givenNonExistingUser_whenStreamAiChat_thenCompletesWithErrorWithoutCacheOrLlm() {

            // given
            Long userId = 999L;
            given(userAiChatCacheService.findCache(userId)).willReturn(Optional.empty());
            given(userStatisticsService.findUserStatistics(userId))
                    .willThrow(new GlobalException(ErrorCode.USER_NOT_FOUND));

            // when
            SseEmitter emitter = userAiChatService.streamAiChat(userId);

            // then
            assertThat(emitter).isNotNull();
            then(userAiChatCacheService).should(never()).saveCache(any(), any());
            then(chatClient).should(never()).prompt();
        }
    }
}
