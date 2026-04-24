package co.kr.climingo.auth.util;

import co.kr.climingo.auth.AuthConstants;
import co.kr.climingo.auth.dto.response.RefreshTokenValueResponse;
import co.kr.climingo.domain.user.entity.User;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.test.context.ActiveProfiles;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class RefreshTokenUtilTest {

    @Autowired
    private RefreshTokenUtil refreshTokenUtil;

    @Autowired
    private StringRedisTemplate redis;

    private static final String TOKEN_HASH = "test-token-hash";
    private static final String REDIS_KEY = AuthConstants.REDIS_REFRESH_TOKEN_PREFIX + TOKEN_HASH;
    private static final Long USER_ID = 1L;
    private static final User.Role ROLE = User.Role.USER;

    @AfterEach
    void cleanup() {
        redis.delete(REDIS_KEY);
    }

    @Nested
    @DisplayName("save 호출 시")
    class WhenSave {

        @Test
        @DisplayName("Redis에 JSON 형태로 저장된다")
        void givenValidUserInfo_whenSave_thenStoresJsonInRedis() {
            // when
            refreshTokenUtil.save(USER_ID, ROLE, TOKEN_HASH);

            // then
            String stored = redis.opsForValue().get(REDIS_KEY);
            assertThat(stored).isNotNull();
            assertThat(stored).contains(String.valueOf(USER_ID));
        }
    }

    @Nested
    @DisplayName("findValue 호출 시")
    class WhenFindValue {

        @Test
        @DisplayName("저장된 토큰이 있으면 값을 반환한다")
        void givenExistingToken_whenFindValue_thenReturnsRefreshTokenValue() {
            // given
            refreshTokenUtil.save(USER_ID, ROLE, TOKEN_HASH);

            // when
            Optional<RefreshTokenValueResponse> result = refreshTokenUtil.findValue(TOKEN_HASH);

            // then
            assertThat(result).isPresent();
            assertThat(result.get().userId()).isEqualTo(USER_ID);
            assertThat(result.get().role()).isEqualTo(ROLE);
        }

        @Test
        @DisplayName("저장된 토큰이 없으면 Optional.empty()를 반환한다")
        void givenNonExistingToken_whenFindValue_thenReturnsEmpty() {
            // when
            Optional<RefreshTokenValueResponse> result = refreshTokenUtil.findValue(TOKEN_HASH);

            // then
            assertThat(result).isEmpty();
        }
    }

    @Nested
    @DisplayName("delete 호출 시")
    class WhenDelete {

        @Test
        @DisplayName("Redis에서 토큰이 삭제된다")
        void givenExistingToken_whenDelete_thenRemovesFromRedis() {
            // given
            refreshTokenUtil.save(USER_ID, ROLE, TOKEN_HASH);

            // when
            refreshTokenUtil.delete(TOKEN_HASH);

            // then
            String stored = redis.opsForValue().get(REDIS_KEY);
            assertThat(stored).isNull();
        }
    }
}