package co.kr.climingo.domain.user.repository;

import co.kr.climingo.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long>, UserRepositoryCustom {
    Optional<User> findByProviderId(String providerId);

    boolean existsByNickname(String nickname);
}