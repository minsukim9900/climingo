package co.kr.climingo.auth;

import co.kr.climingo.auth.jwt.JwtProvider;
import co.kr.climingo.auth.service.RefreshTokenService;
import co.kr.climingo.common.util.CookieUtil;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
@RequiredArgsConstructor
@Slf4j
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final JwtProvider jwtProvider;
    private final CookieUtil cookieUtil;
    private final UserRepository userRepository;
    private final RefreshTokenService refreshTokenService;

    @Value("${app.base-url}")
    private String baseUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String providerId = (String) oAuth2User.getAttributes().get("sub");

        User user = userRepository.findByProviderId(providerId)
                .orElseThrow(() -> new IllegalStateException("유저를 찾을 수 없습니다."));

        String accessToken = jwtProvider.generateAccessToken(user.getId(), user.getRole());
        String refreshToken = refreshTokenService.issue(user);

        cookieUtil.addRefreshTokenCookie(response, refreshToken);
        cookieUtil.addAccessTokenCookie(response, accessToken);

        response.sendRedirect(baseUrl + "/swagger-ui.html");
    }
}
