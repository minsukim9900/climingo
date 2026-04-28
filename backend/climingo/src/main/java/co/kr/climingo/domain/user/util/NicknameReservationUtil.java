package co.kr.climingo.domain.user.util;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class NicknameReservationUtil {

    private static final String USER_KEY_PREFIX = "onboarding:user:";
    private static final String NICKNAME_KEY_PREFIX = "onboarding:nickname:";
    private static final Duration TTL = Duration.ofMinutes(10);

    private final StringRedisTemplate redis;

    public void reserve(Long userId, String nickname) {

        redis.opsForValue().set(userKey(userId), nickname, TTL);
        redis.opsForValue().set(nicknameKey(nickname), String.valueOf(userId), TTL);
    }

    public Optional<String> findReservedNickname(Long userId) {

        String nickname = redis.opsForValue().get(userKey(userId));

        return Optional.ofNullable(nickname);
    }

    public boolean isReservedByOther(String nickname, Long userId) {

        String reservedUserId = redis.opsForValue().get(nicknameKey(nickname));

        return reservedUserId != null && !reservedUserId.equals(String.valueOf(userId));
    }

    public void delete(Long userId, String nickname) {

        redis.delete(userKey(userId));
        redis.delete(nicknameKey(nickname));
    }

    private String userKey(Long userId) {

        return USER_KEY_PREFIX + userId;
    }

    private String nicknameKey(String nickname) {

        return NICKNAME_KEY_PREFIX + nickname;
    }
}
