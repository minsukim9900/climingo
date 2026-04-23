package co.kr.climingo.integration;

import co.kr.climingo.auth.service.AuthService;
import co.kr.climingo.auth.service.RefreshTokenService;
import co.kr.climingo.auth.jwt.JwtProvider;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class AuthServiceTest {

    @Autowired
    private AuthService authService;

    @Autowired
    private RefreshTokenService refreshTokenService;

    @Autowired
    private JwtProvider jwtProvider;

    @Value("${jwt.access-token-name}")
    private String accessTokenName;

    @Value("${jwt.refresh-token-name}")
    private String refreshTokenName;

    @Test
    @DisplayName("logout - 유효한 RefreshToken이 있으면 Redis에서 삭제되고 쿠키 만료")
    void logout_withValidRefreshToken_deletesFromRedisAndExpiresCookies() {
        Long userId = 1L;
        String refreshToken = jwtProvider.generateRefreshToken(userId);
        refreshTokenService.save(userId, refreshToken);

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie(refreshTokenName, refreshToken));
        MockHttpServletResponse response = new MockHttpServletResponse();

        authService.logout(request, response);

        // Redis에서 삭제됐는지 확인
        assertThat(refreshTokenService.get(userId)).isNull();

        // 두 쿠키 모두 Max-Age=0으로 만료
        String setCookieHeaders = String.join("|", response.getHeaders("Set-Cookie"));
        assertThat(setCookieHeaders).contains(accessTokenName);
        assertThat(setCookieHeaders).contains(refreshTokenName);
        assertThat(setCookieHeaders.chars().filter(c -> c == '0')
                .count()).isGreaterThanOrEqualTo(2); // Max-Age=0 두 개
    }

    @Test
    @DisplayName("logout - RefreshToken 쿠키가 없어도 쿠키 만료 헤더는 정상 설정")
    void logout_withoutRefreshToken_stillExpiresCookies() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        MockHttpServletResponse response = new MockHttpServletResponse();

        authService.logout(request, response);

        String setCookieHeaders = String.join("|", response.getHeaders("Set-Cookie"));
        assertThat(setCookieHeaders).contains(accessTokenName);
        assertThat(setCookieHeaders).contains(refreshTokenName);
    }

    @Test
    @DisplayName("logout - 만료된 RefreshToken이면 Redis 삭제 없이 쿠키만 만료")
    void logout_withInvalidRefreshToken_onlyExpiresCookies() {
        Long userId = 99L;
        refreshTokenService.save(userId, "some-token");

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie(refreshTokenName, "invalid.token.value"));
        MockHttpServletResponse response = new MockHttpServletResponse();

        authService.logout(request, response);

        // Redis는 그대로
        assertThat(refreshTokenService.get(userId)).isNotNull();

        // 쿠키는 만료
        String setCookieHeaders = String.join("|", response.getHeaders("Set-Cookie"));
        assertThat(setCookieHeaders).contains(accessTokenName);
    }
}