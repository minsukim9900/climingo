package co.kr.climingo.common.util;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Component
public class CookieUtil {

    @Value("${jwt.access-token-name}")
    private String accessTokenCookieName;
    @Value("${jwt.refresh-token-name}")
    private String refreshTokenCookieName;
    @Value("${app.domain}")
    private String domain;

    @Value("${jwt.access-token-ttl}")
    private Duration accessTokenTtl;
    @Value("${jwt.refresh-token-ttl}")
    private Duration refreshTokenTtl;

    public void addAccessTokenCookie(HttpServletResponse response, String value) {
        addTokenCookie(accessTokenCookieName, value, (int) accessTokenTtl.toSeconds(), response);
    }

    public void addRefreshTokenCookie(HttpServletResponse response, String value) {
        addTokenCookie(refreshTokenCookieName, value, (int) refreshTokenTtl.toSeconds(), response);
    }


    public void clearAccessTokenCookie(HttpServletResponse response) {
        clearTokenFromCookie(accessTokenCookieName, response);
    }

    public void clearRefreshTokenCookie(HttpServletResponse response) {
        clearTokenFromCookie(refreshTokenCookieName, response);
    }

    public String getAccessTokenFromCookie(HttpServletRequest request) {
        return getTokenFromCookie(accessTokenCookieName, request);
    }

    public String getRefreshTokenFromCookie(HttpServletRequest request) {
        return getTokenFromCookie(refreshTokenCookieName, request);
    }

    private void addTokenCookie(String cookieName, String value, int maxAgeSeconds, HttpServletResponse response) {
        ResponseCookie cookie = ResponseCookie.from(cookieName, value)
                .path("/")
                .httpOnly(true)
                .secure(true)
                .domain(domain)
                .maxAge(maxAgeSeconds)
                .sameSite("None")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private void clearTokenFromCookie(String cookieName, HttpServletResponse response) {
        ResponseCookie cookie = ResponseCookie.from(cookieName, "")
                .path("/")
                .httpOnly(true)
                .secure(true)
                .domain(domain)
                .maxAge(0)
                .sameSite("None")
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }


    private String getTokenFromCookie(String cookieName, HttpServletRequest request) {
        if (request.getCookies() == null) return null;

        for (Cookie cookie : request.getCookies()) {
            if (cookieName.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }
}
