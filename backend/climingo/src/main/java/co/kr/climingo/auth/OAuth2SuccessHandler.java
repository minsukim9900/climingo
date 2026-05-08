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
import java.util.Base64;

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

        String redirectUrl = resolveRedirectUrl(request);
        log.info("OAuth2 로그인 성공 → 리다이렉트: {}", redirectUrl);

        response.sendRedirect(redirectUrl);
    }

    private String resolveRedirectUrl(HttpServletRequest request) {
        try {
            String state = request.getParameter("state");
            log.info("state: {}", state);

            if (state != null && state.contains("|")) {
                String encoded = state.substring(state.indexOf("|") + 1);
                String redirectUri = new String(Base64.getUrlDecoder().decode(encoded));
                if (!redirectUri.isBlank()) {
                    return redirectUri;
                }
            }
        } catch (Exception e) {
            log.warn("redirect_uri 파싱 실패: {}", e.getMessage());
        }

        return baseUrl + "/swagger-ui.html";
    }
}
