package co.kr.climingo.auth.util;

import co.kr.climingo.auth.AuthConstants;
import co.kr.climingo.auth.dto.response.RefreshTokenValueResponse;
import co.kr.climingo.domain.user.entity.Role;
import co.kr.climingo.domain.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.time.Duration;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class RefreshTokenUtil {
    private final StringRedisTemplate redis;
    private final ObjectMapper objectMapper;

    @Value("${jwt.refresh-token-ttl}")
    private Duration refreshTokenTtl;

    private String buildKey(String tokenHash) {
        return AuthConstants.REDIS_REFRESH_TOKEN_PREFIX + tokenHash;
    }

    public void save(Long userId, Role role, String tokenHash) {
        String key = buildKey(tokenHash);
        String json = writeJson(RefreshTokenValueResponse.builder()
                .userId(userId)
                .role(role)
                .build());
        redis.opsForValue().set(key, json, refreshTokenTtl);
    }

    public Optional<RefreshTokenValueResponse> findValue(String tokenHash) {
        String key = buildKey(tokenHash);
        String value = redis.opsForValue().get(key);
        if (value == null || value.isEmpty()) {
            return Optional.empty();
        }
        try {
            return Optional.of(objectMapper.readValue(value, RefreshTokenValueResponse.class));
        } catch (JsonProcessingException e) {
            return Optional.empty();
        }
    }

    public void delete(String tokenHash) {
        redis.delete(buildKey(tokenHash));
    }

    private String writeJson(RefreshTokenValueResponse value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }
}