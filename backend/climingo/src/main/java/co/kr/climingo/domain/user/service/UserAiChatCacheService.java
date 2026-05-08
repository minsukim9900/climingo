package co.kr.climingo.domain.user.service;

import co.kr.climingo.domain.user.dto.response.GetCachedAiChatResponse;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserAiChatCacheService {

    private static final String CACHE_KEY_PREFIX = "ai-chat:statistics:";
    private static final long TTL_HOURS = 24L;

    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;

    public Optional<GetCachedAiChatResponse> findCache(Long userId) {

        String key = CACHE_KEY_PREFIX + userId;

        try {
            String value = redisTemplate.opsForValue().get(key);

            if (value == null) {
                return Optional.empty();
            }

            return Optional.of(objectMapper.readValue(value, GetCachedAiChatResponse.class));
        } catch (Exception e) {
            log.warn("Redis 캐시 조회 실패 (userId={}): {}", userId, e.getMessage());

            return Optional.empty();
        }
    }

    public void saveCache(Long userId, String fullContent) {

        String key = CACHE_KEY_PREFIX + userId;
        String generatedAt = LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);

        try {
            GetCachedAiChatResponse response = new GetCachedAiChatResponse(fullContent, generatedAt);
            String json = objectMapper.writeValueAsString(response);

            redisTemplate.opsForValue().set(key, json, TTL_HOURS, TimeUnit.HOURS);
        } catch (JsonProcessingException e) {
            log.warn("Redis 캐시 직렬화 실패 (userId={}): {}", userId, e.getMessage());
        } catch (Exception e) {
            log.warn("Redis 캐시 저장 실패 (userId={}): {}", userId, e.getMessage());
        }
    }
}
