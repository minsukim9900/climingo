package co.kr.climingo.auth;

import co.kr.climingo.auth.service.RefreshTokenService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.AssertionsForClassTypes.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class RefreshTokenServiceTest {

    @Autowired
    private RefreshTokenService refreshTokenService;

    @Autowired
    private RedisTemplate<String, String> redisTemplate;

    @Nested
    @DisplayName("save 호출 시")
    class WhenSave {

        @Test
        @DisplayName("Redis에 Refresh Token이 저장된다")
        void givenUserIdAndToken_whenSave_thenStoreInRedis() {
            // given
            Long userId = 1L;
            String refreshToken = "test-refresh-token";

            // when
            refreshTokenService.save(userId, refreshToken);

            // then
            String result = redisTemplate.opsForValue().get(AuthConstants.REDIS_REFRESH_TOKEN_PREFIX + userId);
            assertThat(result).isEqualTo(refreshToken);

            // cleanup
            redisTemplate.delete(AuthConstants.REDIS_REFRESH_TOKEN_PREFIX + userId);
        }
    }

    @Nested
    @DisplayName("get 호출 시")
    class WhenGet {

        @Test
        @DisplayName("저장된 Refresh Token이 조회된다")
        void givenSavedToken_whenGet_thenReturnToken() {
            // given
            Long userId = 2L;
            String refreshToken = "test-refresh-token";
            refreshTokenService.save(userId, refreshToken);

            // when
            String result = refreshTokenService.get(userId);

            // then
            assertThat(result).isEqualTo(refreshToken);

            // cleanup
            redisTemplate.delete(AuthConstants.REDIS_REFRESH_TOKEN_PREFIX + userId);
        }

        @Test
        @DisplayName("없는 userId면 null이 반환된다")
        void givenInvalidUserId_whenGet_thenReturnNull() {
            // given
            Long userId = 999L;

            // when
            String result = refreshTokenService.get(userId);

            // then
            assertThat(result).isNull();
        }
    }

    @Nested
    @DisplayName("delete 호출 시")
    class WhenDelete {

        @Test
        @DisplayName("Redis에서 Refresh Token이 삭제된다")
        void givenSavedToken_whenDelete_thenRemoveFromRedis() {
            // given
            Long userId = 3L;
            String refreshToken = "test-refresh-token";
            refreshTokenService.save(userId, refreshToken);

            // when
            refreshTokenService.delete(userId);

            // then
            String result = redisTemplate.opsForValue().get(AuthConstants.REDIS_REFRESH_TOKEN_PREFIX + userId);
            assertThat(result).isNull();
        }
    }
}