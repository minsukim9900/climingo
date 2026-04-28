package co.kr.climingo.domain.user.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.user.dto.request.UpdateHeightRequest;
import co.kr.climingo.domain.user.dto.request.UpdateNicknameRequest;
import co.kr.climingo.domain.user.dto.request.UpdateReachRequest;
import co.kr.climingo.domain.user.dto.request.UpdateWeightRequest;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class UserProfileService {

    private final UserRepository userRepository;

    @Transactional
    public void updateNickname(Long userId, UpdateNicknameRequest request) {

        User user = findUserOrThrow(userId);

        if (!request.nickname().equals(user.getNickname())
                && userRepository.existsByNickname(request.nickname())) {
            throw new GlobalException(ErrorCode.DUPLICATE_NICKNAME);
        }

        user.updateNickname(request.nickname());
    }

    @Transactional
    public void updateHeight(Long userId, UpdateHeightRequest request) {

        User user = findUserOrThrow(userId);

        user.updateHeight(request.parsedHeight());
    }

    @Transactional
    public void updateWeight(Long userId, UpdateWeightRequest request) {

        User user = findUserOrThrow(userId);

        user.updateWeight(request.parsedWeight());
    }

    @Transactional
    public void updateReach(Long userId, UpdateReachRequest request) {

        User user = findUserOrThrow(userId);

        user.updateReach(request.parsedReach());
    }

    private User findUserOrThrow(Long userId) {

        return userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_NOT_FOUND));
    }
}
