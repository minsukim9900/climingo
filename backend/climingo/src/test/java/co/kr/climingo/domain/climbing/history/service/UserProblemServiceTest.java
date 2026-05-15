package co.kr.climingo.domain.climbing.history.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.entity.ReviewStatus;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.climbing.history.repository.UserProblemRepository;
import co.kr.climingo.domain.user.entity.User;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.Mockito.mock;

@ExtendWith(MockitoExtension.class)
class UserProblemServiceTest {

    @InjectMocks
    private UserProblemService userProblemService;

    @Mock
    private UserProblemRepository userProblemRepository;

    @Nested
    @DisplayName("createInquiry 메서드")
    class CreateInquiryTest {

        @Test
        @DisplayName("reviewStatus가 NONE인 경우 문의 접수에 성공한다")
        void givenNoneReviewStatus_whenCreateInquiry_thenRequestsReview() {

            // given
            Long userId = 1L;
            Long userProblemId = 10L;

            User user = mock(User.class);
            given(user.getId()).willReturn(userId);

            UserProblem userProblem = mock(UserProblem.class);
            given(userProblem.getUser()).willReturn(user);
            given(userProblem.getReviewStatus()).willReturn(ReviewStatus.NONE);

            given(userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId))
                    .willReturn(Optional.of(userProblem));

            // when
            userProblemService.createInquiry(userId, userProblemId);

            // then
            then(userProblem).should().requestReview();
        }

        @Test
        @DisplayName("reviewStatus가 APPROVE인 경우 INQUIRY_ALREADY_PENDING 예외를 던진다")
        void givenApproveReviewStatus_whenCreateInquiry_thenThrowsInquiryAlreadyPending() {

            // given
            Long userId = 1L;
            Long userProblemId = 10L;

            User user = mock(User.class);
            given(user.getId()).willReturn(userId);

            UserProblem userProblem = mock(UserProblem.class);
            given(userProblem.getUser()).willReturn(user);
            given(userProblem.getReviewStatus()).willReturn(ReviewStatus.APPROVE);

            given(userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId))
                    .willReturn(Optional.of(userProblem));

            // when & then
            assertThatThrownBy(() -> userProblemService.createInquiry(userId, userProblemId))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.INQUIRY_ALREADY_PENDING);
        }

        @Test
        @DisplayName("reviewStatus가 REJECT인 경우 재문의 접수에 성공한다")
        void givenRejectReviewStatus_whenCreateInquiry_thenRequestsReview() {

            // given
            Long userId = 1L;
            Long userProblemId = 10L;

            User user = mock(User.class);
            given(user.getId()).willReturn(userId);

            UserProblem userProblem = mock(UserProblem.class);
            given(userProblem.getUser()).willReturn(user);
            given(userProblem.getReviewStatus()).willReturn(ReviewStatus.REJECT);

            given(userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId))
                    .willReturn(Optional.of(userProblem));

            // when
            userProblemService.createInquiry(userId, userProblemId);

            // then
            then(userProblem).should().requestReview();
        }

        @Test
        @DisplayName("문제 상태가 SUCCESS인 경우 INQUIRY_NOT_ALLOWED 예외를 던진다")
        void givenSuccessStatus_whenCreateInquiry_thenThrowsInquiryNotAllowed() {

            // given
            Long userId = 1L;
            Long userProblemId = 10L;

            User user = mock(User.class);
            given(user.getId()).willReturn(userId);

            UserProblem userProblem = mock(UserProblem.class);
            given(userProblem.getUser()).willReturn(user);
            given(userProblem.getStatus()).willReturn(ProblemStatus.SUCCESS);

            given(userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId))
                    .willReturn(Optional.of(userProblem));

            // when & then
            assertThatThrownBy(() -> userProblemService.createInquiry(userId, userProblemId))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.INQUIRY_NOT_ALLOWED);
        }

        @Test
        @DisplayName("userProblem이 존재하지 않으면 USER_PROBLEM_NOT_FOUND 예외를 던진다")
        void givenNonExistingUserProblem_whenCreateInquiry_thenThrowsUserProblemNotFound() {

            // given
            Long userId = 1L;
            Long userProblemId = 999L;

            given(userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId))
                    .willReturn(Optional.empty());

            // when & then
            assertThatThrownBy(() -> userProblemService.createInquiry(userId, userProblemId))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.USER_PROBLEM_NOT_FOUND);
        }

        @Test
        @DisplayName("본인 소유 문제가 아닌 경우 ACCESS_DENIED 예외를 던진다")
        void givenOtherUsersUserProblem_whenCreateInquiry_thenThrowsAccessDenied() {

            // given
            Long userId = 1L;
            Long otherUserId = 2L;
            Long userProblemId = 10L;

            User owner = mock(User.class);
            given(owner.getId()).willReturn(otherUserId);

            UserProblem userProblem = mock(UserProblem.class);
            given(userProblem.getUser()).willReturn(owner);

            given(userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId))
                    .willReturn(Optional.of(userProblem));

            // when & then
            assertThatThrownBy(() -> userProblemService.createInquiry(userId, userProblemId))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.ACCESS_DENIED);
        }

        @Test
        @DisplayName("reviewStatus가 PENDING인 경우 INQUIRY_ALREADY_PENDING 예외를 던진다")
        void givenPendingReviewStatus_whenCreateInquiry_thenThrowsInquiryAlreadyPending() {

            // given
            Long userId = 1L;
            Long userProblemId = 10L;

            User user = mock(User.class);
            given(user.getId()).willReturn(userId);

            UserProblem userProblem = mock(UserProblem.class);
            given(userProblem.getUser()).willReturn(user);
            given(userProblem.getReviewStatus()).willReturn(ReviewStatus.PENDING);

            given(userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId))
                    .willReturn(Optional.of(userProblem));

            // when & then
            assertThatThrownBy(() -> userProblemService.createInquiry(userId, userProblemId))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.INQUIRY_ALREADY_PENDING);
        }
    }

    @Nested
    @DisplayName("approveInquiry 메서드")
    class ApproveInquiryTest {

        @Test
        @DisplayName("reviewStatus가 PENDING이면 승인에 성공한다")
        void givenPendingReviewStatus_whenApproveInquiry_thenApproves() {

            // given
            Long userProblemId = 10L;

            UserProblem userProblem = mock(UserProblem.class);
            given(userProblem.getReviewStatus()).willReturn(ReviewStatus.PENDING);
            given(userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId))
                    .willReturn(Optional.of(userProblem));

            // when
            userProblemService.approveInquiry(userProblemId);

            // then
            then(userProblem).should().approve();
        }

        @Test
        @DisplayName("userProblem이 존재하지 않으면 USER_PROBLEM_NOT_FOUND 예외를 던진다")
        void givenNonExistingUserProblem_whenApproveInquiry_thenThrowsUserProblemNotFound() {

            // given
            Long userProblemId = 999L;
            given(userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId))
                    .willReturn(Optional.empty());

            // when & then
            assertThatThrownBy(() -> userProblemService.approveInquiry(userProblemId))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.USER_PROBLEM_NOT_FOUND);
        }

        @Test
        @DisplayName("reviewStatus가 PENDING이 아니면 REVIEW_NOT_PENDING 예외를 던진다")
        void givenNonPendingReviewStatus_whenApproveInquiry_thenThrowsReviewNotPending() {

            // given
            Long userProblemId = 10L;

            UserProblem userProblem = mock(UserProblem.class);
            given(userProblem.getReviewStatus()).willReturn(ReviewStatus.NONE);
            given(userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId))
                    .willReturn(Optional.of(userProblem));

            // when & then
            assertThatThrownBy(() -> userProblemService.approveInquiry(userProblemId))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.REVIEW_NOT_PENDING);
        }
    }

    @Nested
    @DisplayName("rejectInquiry 메서드")
    class RejectInquiryTest {

        @Test
        @DisplayName("reviewStatus가 PENDING이면 거절에 성공한다")
        void givenPendingReviewStatus_whenRejectInquiry_thenRejects() {

            // given
            Long userProblemId = 10L;

            UserProblem userProblem = mock(UserProblem.class);
            given(userProblem.getReviewStatus()).willReturn(ReviewStatus.PENDING);
            given(userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId))
                    .willReturn(Optional.of(userProblem));

            // when
            userProblemService.rejectInquiry(userProblemId);

            // then
            then(userProblem).should().reject();
        }

        @Test
        @DisplayName("userProblem이 존재하지 않으면 USER_PROBLEM_NOT_FOUND 예외를 던진다")
        void givenNonExistingUserProblem_whenRejectInquiry_thenThrowsUserProblemNotFound() {

            // given
            Long userProblemId = 999L;
            given(userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId))
                    .willReturn(Optional.empty());

            // when & then
            assertThatThrownBy(() -> userProblemService.rejectInquiry(userProblemId))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.USER_PROBLEM_NOT_FOUND);
        }

        @Test
        @DisplayName("reviewStatus가 PENDING이 아니면 REVIEW_NOT_PENDING 예외를 던진다")
        void givenNonPendingReviewStatus_whenRejectInquiry_thenThrowsReviewNotPending() {

            // given
            Long userProblemId = 10L;

            UserProblem userProblem = mock(UserProblem.class);
            given(userProblem.getReviewStatus()).willReturn(ReviewStatus.APPROVE);
            given(userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId))
                    .willReturn(Optional.of(userProblem));

            // when & then
            assertThatThrownBy(() -> userProblemService.rejectInquiry(userProblemId))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.REVIEW_NOT_PENDING);
        }
    }
}
