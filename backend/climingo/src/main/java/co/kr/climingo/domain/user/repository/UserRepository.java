package co.kr.climingo.domain.user.repository;

import co.kr.climingo.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByProviderId(String providerId);

    // 닉네임 중복 검사용
    boolean existsByNickname(String nickname);
}