package co.kr.climingo.auth.service;

import co.kr.climingo.auth.AuthConstants;
import co.kr.climingo.auth.jwt.JwtProvider;
import co.kr.climingo.common.util.CookieUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final JwtProvider jwtProvider;
    private final CookieUtil cookieUtil;
    private final RedisTemplate<String, String> redisTemplate;

    @Value("${jwt.access-token-name}")
    private String accessTokenName;

    @Value("${jwt.refresh-token-name}")
    private String refreshTokenName;

    public void logout(HttpServletRequest request, HttpServletResponse response) {
        cookieUtil.getCookieValue(request, refreshTokenName)
                .filter(jwtProvider::validate)
                .ifPresent(refreshToken -> {
                    Long userId = jwtProvider.getUserId(refreshToken);
                    redisTemplate.delete(AuthConstants.REDIS_REFRESH_TOKEN_PREFIX + userId);
                });

        cookieUtil.deleteCookie(response, accessTokenName);
        cookieUtil.deleteCookie(response, refreshTokenName);
    }
}
