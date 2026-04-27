package co.kr.climingo.auth.jwt;

import co.kr.climingo.domain.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;

class JwtProviderTest {

    private JwtProvider jwtProvider;

    @BeforeEach
    void setUp() {
        jwtProvider = new JwtProvider(
                "test-jwt-secret-key-must-be-long-enough-32bytes",
                Duration.ofMinutes(30)
        );
    }

    @Nested
    @DisplayName("generateAccessToken 호출 시")
    class WhenGenerateAccessToken {

        @Test
        @DisplayName("userId와 role을 포함한 토큰이 생성된다")
        void givenUserIdAndRole_whenGenerateAccessToken_thenReturnsToken() {
            // given
            Long userId = 1L;
            User.Role role = User.Role.USER;

            // when
            String token = jwtProvider.generateAccessToken(userId, role);

            // then
            assertThat(token).isNotBlank();
        }
    }

    @Nested
    @DisplayName("getUserIdFromToken 호출 시")
    class WhenGetUserIdFromToken {

        @Test
        @DisplayName("토큰에서 userId를 추출한다")
        void givenValidToken_whenGetUserIdFromToken_thenReturnsUserId() {
            // given
            Long userId = 1L;
            String token = jwtProvider.generateAccessToken(userId, User.Role.USER);

            // when
            Long extracted = jwtProvider.getUserIdFromToken(token);

            // then
            assertThat(extracted).isEqualTo(userId);
        }
    }

    @Nested
    @DisplayName("getRoleFromToken 호출 시")
    class WhenGetRoleFromToken {

        @Test
        @DisplayName("토큰에서 role을 추출한다")
        void givenValidToken_whenGetRoleFromToken_thenReturnsRole() {
            // given
            User.Role role = User.Role.USER;
            String token = jwtProvider.generateAccessToken(1L, role);

            // when
            User.Role extracted = jwtProvider.getRoleFromToken(token);

            // then
            assertThat(extracted).isEqualTo(role);
        }
    }

    @Nested
    @DisplayName("validateAccessToken 호출 시")
    class WhenValidateAccessToken {

        @Test
        @DisplayName("유효한 토큰이면 true를 반환한다")
        void givenValidToken_whenValidate_thenReturnsTrue() {
            // given
            String token = jwtProvider.generateAccessToken(1L, User.Role.USER);

            // when & then
            assertThat(jwtProvider.validateAccessToken(token)).isTrue();
        }

        @Test
        @DisplayName("잘못된 토큰이면 false를 반환한다")
        void givenInvalidToken_whenValidate_thenReturnsFalse() {
            assertThat(jwtProvider.validateAccessToken("this.is.not.a.jwt")).isFalse();
        }

        @Test
        @DisplayName("빈 문자열이면 false를 반환한다")
        void givenEmptyToken_whenValidate_thenReturnsFalse() {
            assertThat(jwtProvider.validateAccessToken("")).isFalse();
        }

        @Test
        @DisplayName("만료된 토큰이면 false를 반환한다")
        void givenExpiredToken_whenValidate_thenReturnsFalse() throws InterruptedException {
            // given
            JwtProvider shortLivedProvider = new JwtProvider(
                    "test-jwt-secret-key-must-be-long-enough-32bytes",
                    Duration.ofMillis(1)
            );
            String token = shortLivedProvider.generateAccessToken(1L, User.Role.USER);
            Thread.sleep(10);

            // when & then
            assertThat(shortLivedProvider.validateAccessToken(token)).isFalse();
        }
    }
}