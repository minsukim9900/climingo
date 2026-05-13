package co.kr.climingo.domain.ai.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.ai.dto.request.UserProblemResultRequest;
import co.kr.climingo.domain.climbing.problem.repository.ProblemRepository;
import co.kr.climingo.domain.notification.service.FcmNotificationService;
import co.kr.climingo.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AiUserProblemResultService {

    private final UserRepository userRepository;
    private final ProblemRepository problemRepository;
    private final FcmNotificationService fcmNotificationService;

    public void notifyResult(UserProblemResultRequest request) {
        validateUserExists(request.userId());
        validateProblemExists(request.problemId());

        fcmNotificationService.sendUserProblemResultNotification(request);
    }

    private void validateUserExists(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new GlobalException(ErrorCode.USER_NOT_FOUND);
        }
    }

    private void validateProblemExists(Long problemId) {
        if (!problemRepository.existsById(problemId)) {
            throw new GlobalException(ErrorCode.INVALID_REQUEST);
        }
    }
}