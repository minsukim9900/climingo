package co.kr.climingo.domain.climbing.history.controller;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.climbing.history.service.UserProblemService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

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
class UserProblemControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserProblemService userProblemService;

    private static final Long USER_ID = 1L;

    private UsernamePasswordAuthenticationToken mockAuth() {

        return new UsernamePasswordAuthenticationToken(
                USER_ID,
                null,
                List.of(new SimpleGrantedAuthority("ROLE_USER"))
        );
    }

    private UsernamePasswordAuthenticationToken mockAdminAuth() {

        return new UsernamePasswordAuthenticationToken(
                USER_ID,
                null,
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );
    }

    @Nested
    @DisplayName("POST /userProblem/{userProblemId}/inquiry")
    class CreateInquiryApiTest {

        @Test
        @DisplayName("유효한 요청이면 200을 반환한다")
        void givenValidRequest_whenCreateInquiry_thenReturns200() throws Exception {

            // given
            Long userProblemId = 10L;
            doNothing().when(userProblemService).createInquiry(eq(USER_ID), eq(userProblemId));

            // when & then
            mockMvc.perform(post("/userProblem/{userProblemId}/inquiry", userProblemId)
                            .with(authentication(mockAuth())))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.statusCode").value(200));
        }

        @Test
        @DisplayName("존재하지 않는 userProblem이면 404를 반환한다")
        void givenNonExistingUserProblem_whenCreateInquiry_thenReturns404() throws Exception {

            // given
            Long userProblemId = 999L;
            doThrow(new GlobalException(ErrorCode.USER_PROBLEM_NOT_FOUND))
                    .when(userProblemService).createInquiry(eq(USER_ID), eq(userProblemId));

            // when & then
            mockMvc.perform(post("/userProblem/{userProblemId}/inquiry", userProblemId)
                            .with(authentication(mockAuth())))
                    .andExpect(status().isNotFound());
        }

        @Test
        @DisplayName("본인 소유 문제가 아닌 경우 403을 반환한다")
        void givenOtherUsersUserProblem_whenCreateInquiry_thenReturns403() throws Exception {

            // given
            Long userProblemId = 10L;
            doThrow(new GlobalException(ErrorCode.ACCESS_DENIED))
                    .when(userProblemService).createInquiry(eq(USER_ID), eq(userProblemId));

            // when & then
            mockMvc.perform(post("/userProblem/{userProblemId}/inquiry", userProblemId)
                            .with(authentication(mockAuth())))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("이미 문의가 접수된 경우 409를 반환한다")
        void givenAlreadyPendingInquiry_whenCreateInquiry_thenReturns409() throws Exception {

            // given
            Long userProblemId = 10L;
            doThrow(new GlobalException(ErrorCode.INQUIRY_ALREADY_PENDING))
                    .when(userProblemService).createInquiry(eq(USER_ID), eq(userProblemId));

            // when & then
            mockMvc.perform(post("/userProblem/{userProblemId}/inquiry", userProblemId)
                            .with(authentication(mockAuth())))
                    .andExpect(status().isConflict());
        }
    }

    @Nested
    @DisplayName("POST /userProblem/{userProblemId}/approve")
    class ApproveInquiryApiTest {

        @Test
        @DisplayName("어드민 권한으로 요청하면 200을 반환한다")
        void givenAdminAuth_whenApproveInquiry_thenReturns200() throws Exception {

            // given
            Long userProblemId = 10L;
            doNothing().when(userProblemService).approveInquiry(eq(userProblemId));

            // when & then
            mockMvc.perform(post("/userProblem/{userProblemId}/approve", userProblemId)
                            .with(authentication(mockAdminAuth())))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.statusCode").value(200));
        }

        @Test
        @DisplayName("일반 유저 권한으로 요청하면 403을 반환한다")
        void givenUserAuth_whenApproveInquiry_thenReturns403() throws Exception {

            // given
            Long userProblemId = 10L;

            // when & then
            mockMvc.perform(post("/userProblem/{userProblemId}/approve", userProblemId)
                            .with(authentication(mockAuth())))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("userProblem이 존재하지 않으면 404를 반환한다")
        void givenNonExistingUserProblem_whenApproveInquiry_thenReturns404() throws Exception {

            // given
            Long userProblemId = 999L;
            doThrow(new GlobalException(ErrorCode.USER_PROBLEM_NOT_FOUND))
                    .when(userProblemService).approveInquiry(eq(userProblemId));

            // when & then
            mockMvc.perform(post("/userProblem/{userProblemId}/approve", userProblemId)
                            .with(authentication(mockAdminAuth())))
                    .andExpect(status().isNotFound());
        }

        @Test
        @DisplayName("문의 접수 상태가 아니면 400을 반환한다")
        void givenNotPendingStatus_whenApproveInquiry_thenReturns400() throws Exception {

            // given
            Long userProblemId = 10L;
            doThrow(new GlobalException(ErrorCode.REVIEW_NOT_PENDING))
                    .when(userProblemService).approveInquiry(eq(userProblemId));

            // when & then
            mockMvc.perform(post("/userProblem/{userProblemId}/approve", userProblemId)
                            .with(authentication(mockAdminAuth())))
                    .andExpect(status().isBadRequest());
        }
    }

    @Nested
    @DisplayName("POST /userProblem/{userProblemId}/reject")
    class RejectInquiryApiTest {

        @Test
        @DisplayName("어드민 권한으로 요청하면 200을 반환한다")
        void givenAdminAuth_whenRejectInquiry_thenReturns200() throws Exception {

            // given
            Long userProblemId = 10L;
            doNothing().when(userProblemService).rejectInquiry(eq(userProblemId));

            // when & then
            mockMvc.perform(post("/userProblem/{userProblemId}/reject", userProblemId)
                            .with(authentication(mockAdminAuth())))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.statusCode").value(200));
        }

        @Test
        @DisplayName("일반 유저 권한으로 요청하면 403을 반환한다")
        void givenUserAuth_whenRejectInquiry_thenReturns403() throws Exception {

            // given
            Long userProblemId = 10L;

            // when & then
            mockMvc.perform(post("/userProblem/{userProblemId}/reject", userProblemId)
                            .with(authentication(mockAuth())))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("userProblem이 존재하지 않으면 404를 반환한다")
        void givenNonExistingUserProblem_whenRejectInquiry_thenReturns404() throws Exception {

            // given
            Long userProblemId = 999L;
            doThrow(new GlobalException(ErrorCode.USER_PROBLEM_NOT_FOUND))
                    .when(userProblemService).rejectInquiry(eq(userProblemId));

            // when & then
            mockMvc.perform(post("/userProblem/{userProblemId}/reject", userProblemId)
                            .with(authentication(mockAdminAuth())))
                    .andExpect(status().isNotFound());
        }

        @Test
        @DisplayName("문의 접수 상태가 아니면 400을 반환한다")
        void givenNotPendingStatus_whenRejectInquiry_thenReturns400() throws Exception {

            // given
            Long userProblemId = 10L;
            doThrow(new GlobalException(ErrorCode.REVIEW_NOT_PENDING))
                    .when(userProblemService).rejectInquiry(eq(userProblemId));

            // when & then
            mockMvc.perform(post("/userProblem/{userProblemId}/reject", userProblemId)
                            .with(authentication(mockAdminAuth())))
                    .andExpect(status().isBadRequest());
        }
    }
}
