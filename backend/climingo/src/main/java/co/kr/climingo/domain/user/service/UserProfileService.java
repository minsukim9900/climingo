package co.kr.climingo.domain.user.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.user.dto.request.UpdateHeightRequest;
import co.kr.climingo.domain.user.dto.request.UpdateNicknameRequest;
import co.kr.climingo.domain.user.dto.request.UpdateReachRequest;
import co.kr.climingo.domain.user.dto.request.UpdateWeightRequest;
import co.kr.climingo.domain.user.dto.response.GetUserProfileResponse;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import co.kr.climingo.domain.user.util.NicknameReservationUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class UserProfileService {

    private final UserRepository userRepository;
    private final NicknameReservationUtil nicknameReservationUtil;

    public GetUserProfileResponse getUserProfile(Long userId){
        User user = findUserOrThrow(userId);
        return GetUserProfileResponse.of(user);
    }

    @Transactional
    public void updateNickname(Long userId, UpdateNicknameRequest request) {

        User user = findUserOrThrow(userId);

        String newNickname = request.nickname();
        boolean isSameAsCurrentNickname = newNickname.equals(user.getNickname());

        if (!isSameAsCurrentNickname && userRepository.existsByNickname(newNickname)) {
            throw new GlobalException(ErrorCode.DUPLICATE_NICKNAME);
        }

        if (!isSameAsCurrentNickname && nicknameReservationUtil.isReservedByOther(newNickname, userId)) {
            throw new GlobalException(ErrorCode.DUPLICATE_NICKNAME);
        }

        user.updateNickname(newNickname);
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
