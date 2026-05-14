package co.kr.climingo.domain.user.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.user.dto.request.RegisterUserDeviceRequest;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.entity.UserDevice;
import co.kr.climingo.domain.user.repository.UserDeviceRepository;
import co.kr.climingo.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class UserDeviceService {

    private final UserRepository userRepository;
    private final UserDeviceRepository userDeviceRepository;

    public void registerDevice(
            Long userId,
            RegisterUserDeviceRequest request
    ) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_NOT_FOUND));

        userDeviceRepository.findByFcmToken(request.fcmToken())
                .ifPresentOrElse(
                        userDevice -> userDevice.updateUser(user),
                        () -> userDeviceRepository.save(UserDevice.create(user, request.fcmToken()))
                );
    }
}