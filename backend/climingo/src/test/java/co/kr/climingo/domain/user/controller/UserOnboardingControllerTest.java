package co.kr.climingo.domain.user.controller;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.user.dto.request.RegisterNicknameRequest;
import co.kr.climingo.domain.user.dto.request.SurveyRequest;
import co.kr.climingo.domain.user.service.UserOnboardingService;
import com.fasterxml.jackson.databind.ObjectMapper;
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

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class UserOnboardingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private UserOnboardingService userOnboardingService;

    private static final Long USER_ID = 1L;

    private UsernamePasswordAuthenticationToken mockAuth() {

        return new UsernamePasswordAuthenticationToken(
                USER_ID,
                null,
                List.of(new SimpleGrantedAuthority("ROLE_GUEST"))
        );
    }

    @Nested
    @DisplayName("POST /onboarding/nickname")
    class RegisterNicknameApiTest {

        @Test
        @DisplayName("사용 가능한 닉네임이면 200을 반환한다")
        void givenAvailableNickname_whenRegisterNickname_thenReturns200() throws Exception {

            // given
            RegisterNicknameRequest request = new RegisterNicknameRequest("클라이머");
            doNothing().when(userOnboardingService).registerNickname(eq(USER_ID), any());

            // when & then
            mockMvc.perform(post("/onboarding/nickname")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.statusCode").value(200));
        }

        @Test
        @DisplayName("닉네임이 빈 값이면 400을 반환한다")
        void givenBlankNickname_whenRegisterNickname_thenReturns400() throws Exception {

            // given
            RegisterNicknameRequest request = new RegisterNicknameRequest("");

            // when & then
            mockMvc.perform(post("/onboarding/nickname")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isBadRequest());
        }

        @Test
        @DisplayName("중복된 닉네임이면 409를 반환한다")
        void givenDuplicateNickname_whenRegisterNickname_thenReturns409() throws Exception {

            // given
            RegisterNicknameRequest request = new RegisterNicknameRequest("클라이머");
            doThrow(new GlobalException(ErrorCode.DUPLICATE_NICKNAME))
                    .when(userOnboardingService).registerNickname(eq(USER_ID), any());

            // when & then
            mockMvc.perform(post("/onboarding/nickname")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isConflict());
        }
    }

    @Nested
    @DisplayName("POST /onboarding/survey")
    class RegisterSurveyApiTest {

        @Test
        @DisplayName("유효한 설문 정보면 200을 반환한다")
        void givenValidSurvey_whenRegisterSurvey_thenReturns200() throws Exception {

            // given
            SurveyRequest request = new SurveyRequest("M", "175", "70", "180");
            doNothing().when(userOnboardingService).registerSurvey(eq(USER_ID), any(), any(), any());

            // when & then
            mockMvc.perform(post("/onboarding/survey")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.statusCode").value(200));
        }

        @Test
        @DisplayName("선점된 닉네임이 없으면 400을 반환한다")
        void givenNoReservedNickname_whenRegisterSurvey_thenReturns400() throws Exception {

            // given
            SurveyRequest request = new SurveyRequest("M", "175", "70", "180");
            doThrow(new GlobalException(ErrorCode.NICKNAME_NOT_RESERVED))
                    .when(userOnboardingService).registerSurvey(eq(USER_ID), any(), any(), any());

            // when & then
            mockMvc.perform(post("/onboarding/survey")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isBadRequest());
        }

        @Test
        @DisplayName("성별이 잘못된 값이면 400을 반환한다")
        void givenInvalidGender_whenRegisterSurvey_thenReturns400() throws Exception {

            // given
            SurveyRequest request = new SurveyRequest("X", "175", "70", "180");

            // when & then
            mockMvc.perform(post("/onboarding/survey")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isBadRequest());
        }
    }
}
