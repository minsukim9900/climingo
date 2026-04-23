package co.kr.climingo.auth.service;


import co.kr.climingo.auth.AuthConstants;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private final RedisTemplate<String, String> redisTemplate;

    @Value("${jwt.refresh-token-ttl}")
    private Duration refreshTokenTtl;

    public void save(Long userId, String refreshToken) {
        redisTemplate.opsForValue().set(
                AuthConstants.REDIS_REFRESH_TOKEN_PREFIX + userId,
                refreshToken,
                refreshTokenTtl
        );
    }

    public String get(Long userId) {
        return redisTemplate.opsForValue().get(AuthConstants.REDIS_REFRESH_TOKEN_PREFIX + userId);
    }

    public void delete(Long userId) {
        redisTemplate.delete(AuthConstants.REDIS_REFRESH_TOKEN_PREFIX + userId);
    }
}