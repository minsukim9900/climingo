package co.kr.climingo.domain.climbing.history.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.entity.ReviewStatus;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.climbing.history.repository.UserProblemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserProblemService {

    private final UserProblemRepository userProblemRepository;

    @Transactional
    public void createInquiry(
            Long userId,
            Long userProblemId
    ) {
        UserProblem userProblem = userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId)
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_PROBLEM_NOT_FOUND));

        validateOwner(userProblem, userId);

        if (userProblem.getStatus() == ProblemStatus.SUCCESS) {
            throw new GlobalException(ErrorCode.INQUIRY_NOT_ALLOWED);
        }

        ReviewStatus reviewStatus = userProblem.getReviewStatus();
        if (reviewStatus == ReviewStatus.PENDING || reviewStatus == ReviewStatus.APPROVE) {
            throw new GlobalException(ErrorCode.INQUIRY_ALREADY_PENDING);
        }

        userProblem.requestReview();
    }

    @Transactional
    public void approveInquiry(Long userProblemId) {
        UserProblem userProblem = userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId)
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_PROBLEM_NOT_FOUND));

        if (userProblem.getReviewStatus() != ReviewStatus.PENDING) {
            throw new GlobalException(ErrorCode.REVIEW_NOT_PENDING);
        }

        userProblem.approve();
    }

    @Transactional
    public void rejectInquiry(Long userProblemId) {
        UserProblem userProblem = userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId)
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_PROBLEM_NOT_FOUND));

        if (userProblem.getReviewStatus() != ReviewStatus.PENDING) {
            throw new GlobalException(ErrorCode.REVIEW_NOT_PENDING);
        }

        userProblem.reject();
    }

    @Transactional
    public void deleteUserProblem(
            Long userId,
            Long userProblemId
    ) {
        UserProblem userProblem = userProblemRepository.findByIdAndDeletedAtIsNull(userProblemId)
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_PROBLEM_NOT_FOUND));

        validateOwner(userProblem, userId);

        userProblem.softDelete();
    }

    private void validateOwner(
            UserProblem userProblem,
            Long userId
    ) {
        if (!userProblem.getUser().getId().equals(userId)) {
            throw new GlobalException(ErrorCode.ACCESS_DENIED);
        }
    }
}
