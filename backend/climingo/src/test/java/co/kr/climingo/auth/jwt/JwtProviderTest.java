package co.kr.climingo.auth.jwt;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;

class JwtProviderTest {

    private JwtProvider jwtProvider;

    @BeforeEach
    void setUp() {
        jwtProvider = new JwtProvider(
                "test-jwt-secret-key-must-be-long-enough-32bytes",
                Duration.ofMinutes(30),
                Duration.ofDays(7)
        );
    }

    @Test
    @DisplayName("Access Token 생성 후 userId 추출 성공")
    void generateAccessToken_andGetUserId() {
        Long userId = 1L;

        String token = jwtProvider.generateAccessToken(userId);
        Long extracted = jwtProvider.getUserId(token);

        assertThat(extracted).isEqualTo(userId);
    }

    @Test
    @DisplayName("Refresh Token 생성 후 userId 추출 성공")
    void generateRefreshToken_andGetUserId() {
        Long userId = 42L;

        String token = jwtProvider.generateRefreshToken(userId);
        Long extracted = jwtProvider.getUserId(token);

        assertThat(extracted).isEqualTo(userId);
    }

    @Test
    @DisplayName("유효한 토큰 validate 통과")
    void validate_validToken_returnsTrue() {
        String token = jwtProvider.generateAccessToken(1L);

        assertThat(jwtProvider.validate(token)).isTrue();
    }

    @Test
    @DisplayName("잘못된 토큰 validate 실패")
    void validate_invalidToken_returnsFalse() {
        assertThat(jwtProvider.validate("this.is.not.a.jwt")).isFalse();
    }

    @Test
    @DisplayName("만료된 토큰 validate 실패")
    void validate_expiredToken_returnsFalse() throws Exception {
        JwtProvider shortLivedProvider = new JwtProvider(
                "test-jwt-secret-key-must-be-long-enough-32bytes",
                Duration.ofMillis(1),
                Duration.ofMillis(1)
        );

        String token = shortLivedProvider.generateAccessToken(1L);
        Thread.sleep(10);

        assertThat(shortLivedProvider.validate(token)).isFalse();
    }

    @Test
    @DisplayName("빈 문자열 토큰 validate 실패")
    void validate_emptyToken_returnsFalse() {
        assertThat(jwtProvider.validate("")).isFalse();
    }
}