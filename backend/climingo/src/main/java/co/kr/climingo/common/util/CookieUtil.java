package co.kr.climingo.common.util;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Optional;

@Component
@Slf4j
public class CookieUtil {

    @Value("${app.domain}")
    private String domain;

    public void addCookie(HttpServletResponse response, String name, String value, int maxAge) {
        boolean isLocal = domain.equals("localhost");

        ResponseCookie cookie = ResponseCookie.from(name, value)
                .httpOnly(true)
                .secure(!isLocal)
                .path("/")
                .domain(isLocal ? null : domain)
                .maxAge(maxAge)
                .sameSite("None")
                .build();

        log.info("[Cookie] Set-Cookie 헤더: {}", cookie.toString());

        response.addHeader("Set-Cookie", cookie.toString());
    }

    public void deleteCookie(HttpServletResponse response, String name) {
        ResponseCookie cookie = ResponseCookie.from(name, "")
                .httpOnly(true)
                .secure(true)
                .path("/")
                .domain(domain)
                .maxAge(0)
                .sameSite("None")
                .build();
        response.addHeader("Set-Cookie", cookie.toString());
    }

    public Optional<String> getCookieValue(HttpServletRequest request, String name) {
        if (request.getCookies() == null) return Optional.empty();
        return Arrays.stream(request.getCookies())
                .filter(c -> c.getName().equals(name))
                .map(jakarta.servlet.http.Cookie::getValue)
                .findFirst();
    }
}