package co.kr.climingo.domain.user.repository;

import co.kr.climingo.domain.user.entity.UserDevice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserDeviceRepository extends JpaRepository<UserDevice, Long> {

    List<UserDevice> findAllByUserId(Long userId);

    Optional<UserDevice> findByFcmToken(String fcmToken);

    boolean existsByUserIdAndFcmToken(Long userId, String fcmToken);
}