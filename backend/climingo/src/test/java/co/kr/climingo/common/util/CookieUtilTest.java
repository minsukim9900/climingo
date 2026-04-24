package co.kr.climingo.common.util;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class CookieUtilTest {

    @Autowired
    private CookieUtil cookieUtil;

    private MockHttpServletResponse response;
    private MockHttpServletRequest request;

    @BeforeEach
    void setUp() {
        response = new MockHttpServletResponse();
        request = new MockHttpServletRequest();
    }

    @Nested
    @DisplayName("addAccessTokenCookie 호출 시")
    class WhenAddAccessTokenCookie {

        @Test
        @DisplayName("Set-Cookie 헤더에 토큰 name/value/maxAge가 포함된다")
        void givenTokenValue_whenAddAccessTokenCookie_thenSetsHeader() {
            // when
            cookieUtil.addAccessTokenCookie(response, "token-value");

            // then
            String header = response.getHeader("Set-Cookie");
            assertThat(header).contains("token-value");
            assertThat(header).contains("HttpOnly");
            assertThat(header).contains("Max-Age");
        }
    }

    @Nested
    @DisplayName("clearAccessTokenCookie 호출 시")
    class WhenClearAccessTokenCookie {

        @Test
        @DisplayName("Max-Age=0으로 Set-Cookie 헤더가 설정된다")
        void givenResponse_whenClearAccessTokenCookie_thenSetsMaxAgeZero() {
            // when
            cookieUtil.clearAccessTokenCookie(response);

            // then
            String header = response.getHeader("Set-Cookie");
            assertThat(header).contains("Max-Age=0");
        }
    }

    @Nested
    @DisplayName("getAccessTokenFromCookie 호출 시")
    class WhenGetAccessTokenFromCookie {

        @Test
        @DisplayName("쿠키가 존재하면 값을 반환한다")
        void givenExistingCookie_whenGetAccessToken_thenReturnsValue() {
            // given - 실제 쿠키 이름은 application-test.yml의 jwt.access-token-name 값
            String cookieName = "ACCESS_TOKEN"; // yml에 맞게 조정
            request.setCookies(new Cookie(cookieName, "my-token"));

            // when
            String result = cookieUtil.getAccessTokenFromCookie(request);

            // then
            assertThat(result).isEqualTo("my-token");
        }

        @Test
        @DisplayName("쿠키가 없으면 null을 반환한다")
        void givenNoCookies_whenGetAccessToken_thenReturnsNull() {
            // when
            String result = cookieUtil.getAccessTokenFromCookie(request);

            // then
            assertThat(result).isNull();
        }

        @Test
        @DisplayName("다른 이름의 쿠키만 있으면 null을 반환한다")
        void givenOtherCookie_whenGetAccessToken_thenReturnsNull() {
            // given
            request.setCookies(new Cookie("OTHER", "value"));

            // when
            String result = cookieUtil.getAccessTokenFromCookie(request);

            // then
            assertThat(result).isNull();
        }
    }
}