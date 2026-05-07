package co.kr.climingo.domain.user.controller;

import co.kr.climingo.domain.user.service.UserAiChatService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class UserAiChatControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserAiChatService userAiChatService;

    private static final Long USER_ID = 1L;

    private UsernamePasswordAuthenticationToken mockAuth() {

        return new UsernamePasswordAuthenticationToken(
                USER_ID,
                null,
                List.of(new SimpleGrantedAuthority("ROLE_USER"))
        );
    }

    @Nested
    @DisplayName("GET /users/ai-chat/stream")
    class GetAiChatStreamApiTest {

        @Test
        @DisplayName("인증된 사용자 요청이면 200과 text/event-stream Content-Type을 반환한다")
        void givenAuthenticatedUser_whenGetAiChatStream_thenReturns200WithEventStreamContentType() throws Exception {

            // given
            SseEmitter completedEmitter = new SseEmitter();
            completedEmitter.complete();
            given(userAiChatService.streamAiChat(any())).willReturn(completedEmitter);

            // when & then
            mockMvc.perform(get("/users/ai-chat/stream")
                            .with(authentication(mockAuth())))
                    .andExpect(status().isOk())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_EVENT_STREAM));
        }

        @Test
        @DisplayName("인증 없는 요청이면 401 또는 302를 반환한다")
        void givenUnauthenticatedRequest_whenGetAiChatStream_thenReturns401Or302() throws Exception {

            // when & then
            mockMvc.perform(get("/users/ai-chat/stream"))
                    .andExpect(status().is(org.hamcrest.Matchers.anyOf(
                            org.hamcrest.Matchers.is(401),
                            org.hamcrest.Matchers.is(302)
                    )));
        }
    }
}
