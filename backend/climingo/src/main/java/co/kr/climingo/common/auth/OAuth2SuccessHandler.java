package co.kr.climingo.common.auth;

import co.kr.climingo.common.jwt.JwtProvider;
import co.kr.climingo.common.util.CookieUtil;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.Duration;

@Component
@RequiredArgsConstructor
@Slf4j
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final JwtProvider jwtProvider;
    private final CookieUtil cookieUtil;
    private final UserRepository userRepository;
    private final RedisTemplate<String, String> redisTemplate;

    @Value("${jwt.access-token-name}")
    private String accessTokenName;

    @Value("${jwt.refresh-token-name}")
    private String refreshTokenName;

    @Value("${jwt.access-token-ttl}")
    private Duration accessTokenTtl;

    @Value("${jwt.refresh-token-ttl}")
    private Duration refreshTokenTtl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String providerId = (String) oAuth2User.getAttributes().get("sub");

        User user = userRepository.findByProviderId(providerId)
                .orElseThrow(() -> new IllegalStateException("유저를 찾을 수 없습니다."));

        log.info("[OAuth2] 토큰 발급 시작 - userId: {}", user.getId());

        String accessToken = jwtProvider.generateAccessToken(user.getId());
        String refreshToken = jwtProvider.generateRefreshToken(user.getId());

        cookieUtil.addCookie(response, accessTokenName, accessToken, (int) accessTokenTtl.toSeconds());
        cookieUtil.addCookie(response, refreshTokenName, refreshToken, (int) refreshTokenTtl.toSeconds());

        redisTemplate.opsForValue().set(
                "refresh:" + user.getId(),
                refreshToken,
                refreshTokenTtl
        );

        log.info("[OAuth2] 쿠키 발급 완료 - userId: {}", user.getId());

        response.setContentType("text/html;charset=UTF-8");
        response.getWriter().write("""
            <html>
            <body>
            <script>
                document.cookie = "ACCESS_TOKEN=%s; path=/; max-age=1800; SameSite=Lax";
                document.cookie = "REFRESH_TOKEN=%s; path=/; max-age=604800; SameSite=Lax";
                window.location.href = "/swagger-ui.html";
            </script>
            </body>
            </html>
            """.formatted(accessToken, refreshToken));
    }
}