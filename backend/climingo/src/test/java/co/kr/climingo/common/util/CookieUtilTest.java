package co.kr.climingo.common.util;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

class CookieUtilTest {

    private CookieUtil cookieUtil;
    private MockHttpServletResponse response;
    private MockHttpServletRequest request;

    @BeforeEach
    void setUp() throws Exception {
        cookieUtil = new CookieUtil();
        var field = CookieUtil.class.getDeclaredField("domain");
        field.setAccessible(true);
        field.set(cookieUtil, "localhost");

        response = new MockHttpServletResponse();
        request = new MockHttpServletRequest();
    }

    @Test
    @DisplayName("addCookie - Set-Cookie 헤더에 name/value/maxAge 포함")
    void addCookie_setsHeaderCorrectly() {
        cookieUtil.addCookie(response, "ACCESS_TOKEN", "token-value", 1800);

        String header = response.getHeader("Set-Cookie");
        assertThat(header).contains("ACCESS_TOKEN=token-value");
        assertThat(header).contains("Max-Age=1800");
        assertThat(header).contains("HttpOnly");
    }

    @Test
    @DisplayName("deleteCookie - maxAge=0, 빈 값으로 Set-Cookie 설정")
    void deleteCookie_setsMaxAgeZero() {
        cookieUtil.deleteCookie(response, "ACCESS_TOKEN");

        String header = response.getHeader("Set-Cookie");
        assertThat(header).contains("ACCESS_TOKEN=");
        assertThat(header).contains("Max-Age=0");
    }

    @Test
    @DisplayName("getCookieValue - 존재하는 쿠키 값 반환")
    void getCookieValue_existingCookie_returnsValue() {
        request.setCookies(new Cookie("ACCESS_TOKEN", "my-token"));

        Optional<String> result = cookieUtil.getCookieValue(request, "ACCESS_TOKEN");

        assertThat(result).isPresent().hasValue("my-token");
    }

    @Test
    @DisplayName("getCookieValue - 없는 쿠키 empty 반환")
    void getCookieValue_missingCookie_returnsEmpty() {
        request.setCookies(new Cookie("OTHER", "value"));

        Optional<String> result = cookieUtil.getCookieValue(request, "ACCESS_TOKEN");

        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("getCookieValue - 쿠키 자체가 null이면 empty 반환")
    void getCookieValue_noCookies_returnsEmpty() {
        Optional<String> result = cookieUtil.getCookieValue(request, "ACCESS_TOKEN");

        assertThat(result).isEmpty();
    }
}
