package co.kr.climingo.domain.climbing.history.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.climbing.history.repository.UserProblemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class UserProblemService {

    private final UserProblemRepository userProblemRepository;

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