package co.kr.climingo.domain.user.controller;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.user.dto.request.UpdateHeightRequest;
import co.kr.climingo.domain.user.dto.request.UpdateNicknameRequest;
import co.kr.climingo.domain.user.dto.request.UpdateReachRequest;
import co.kr.climingo.domain.user.dto.request.UpdateWeightRequest;
import co.kr.climingo.domain.user.service.UserProfileService;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class UserProfileControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private UserProfileService userProfileService;

    private static final Long USER_ID = 1L;

    private UsernamePasswordAuthenticationToken mockAuth() {

        return new UsernamePasswordAuthenticationToken(
                USER_ID,
                null,
                List.of(new SimpleGrantedAuthority("ROLE_USER"))
        );
    }

    @Nested
    @DisplayName("PATCH /users/me/nickname")
    class UpdateNicknameApiTest {

        @Test
        @DisplayName("유효한 닉네임이면 200을 반환한다")
        void givenValidNickname_whenUpdateNickname_thenReturns200() throws Exception {

            // given
            UpdateNicknameRequest request = new UpdateNicknameRequest("newNickname");
            doNothing().when(userProfileService).updateNickname(eq(USER_ID), any());

            // when & then
            mockMvc.perform(patch("/users/me/nickname")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.statusCode").value(200));
        }

        @Test
        @DisplayName("닉네임이 빈 값이면 400을 반환한다")
        void givenBlankNickname_whenUpdateNickname_thenReturns400() throws Exception {

            // given
            UpdateNicknameRequest request = new UpdateNicknameRequest("");

            // when & then
            mockMvc.perform(patch("/users/me/nickname")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isBadRequest());
        }

        @Test
        @DisplayName("중복된 닉네임이면 409를 반환한다")
        void givenDuplicateNickname_whenUpdateNickname_thenReturns409() throws Exception {

            // given
            UpdateNicknameRequest request = new UpdateNicknameRequest("takenNickname");
            doThrow(new GlobalException(ErrorCode.DUPLICATE_NICKNAME))
                    .when(userProfileService).updateNickname(eq(USER_ID), any());

            // when & then
            mockMvc.perform(patch("/users/me/nickname")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isConflict());
        }
    }

    @Nested
    @DisplayName("PATCH /users/me/height")
    class UpdateHeightApiTest {

        @Test
        @DisplayName("유효한 키 값이면 200을 반환한다")
        void givenValidHeight_whenUpdateHeight_thenReturns200() throws Exception {

            // given
            UpdateHeightRequest request = new UpdateHeightRequest("175");
            doNothing().when(userProfileService).updateHeight(eq(USER_ID), any());

            // when & then
            mockMvc.perform(patch("/users/me/height")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.statusCode").value(200));
        }

        @Test
        @DisplayName("범위를 벗어난 키 값이면 400을 반환한다")
        void givenOutOfRangeHeight_whenUpdateHeight_thenReturns400() throws Exception {

            // given
            UpdateHeightRequest request = new UpdateHeightRequest("50");

            // when & then
            mockMvc.perform(patch("/users/me/height")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isBadRequest());
        }
    }

    @Nested
    @DisplayName("PATCH /users/me/weight")
    class UpdateWeightApiTest {

        @Test
        @DisplayName("유효한 몸무게 값이면 200을 반환한다")
        void givenValidWeight_whenUpdateWeight_thenReturns200() throws Exception {

            // given
            UpdateWeightRequest request = new UpdateWeightRequest("70");
            doNothing().when(userProfileService).updateWeight(eq(USER_ID), any());

            // when & then
            mockMvc.perform(patch("/users/me/weight")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.statusCode").value(200));
        }

        @Test
        @DisplayName("범위를 벗어난 몸무게 값이면 400을 반환한다")
        void givenOutOfRangeWeight_whenUpdateWeight_thenReturns400() throws Exception {

            // given
            UpdateWeightRequest request = new UpdateWeightRequest("10");

            // when & then
            mockMvc.perform(patch("/users/me/weight")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isBadRequest());
        }
    }

    @Nested
    @DisplayName("PATCH /users/me/reach")
    class UpdateReachApiTest {

        @Test
        @DisplayName("유효한 팔 길이 값이면 200을 반환한다")
        void givenValidReach_whenUpdateReach_thenReturns200() throws Exception {

            // given
            UpdateReachRequest request = new UpdateReachRequest("180");
            doNothing().when(userProfileService).updateReach(eq(USER_ID), any());

            // when & then
            mockMvc.perform(patch("/users/me/reach")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.statusCode").value(200));
        }

        @Test
        @DisplayName("범위를 벗어난 팔 길이 값이면 400을 반환한다")
        void givenOutOfRangeReach_whenUpdateReach_thenReturns400() throws Exception {

            // given
            UpdateReachRequest request = new UpdateReachRequest("50");

            // when & then
            mockMvc.perform(patch("/users/me/reach")
                            .with(authentication(mockAuth()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isBadRequest());
        }
    }
}
