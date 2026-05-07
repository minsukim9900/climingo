package co.kr.climingo.integration;

import co.kr.climingo.auth.dto.response.RefreshTokenValueResponse;
import co.kr.climingo.auth.jwt.JwtProvider;
import co.kr.climingo.auth.service.AuthService;
import co.kr.climingo.auth.util.RefreshTokenUtil;
import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.common.util.CookieUtil;
import co.kr.climingo.common.util.HashUtil;
import co.kr.climingo.domain.user.entity.Role;
import co.kr.climingo.domain.user.entity.User;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.*;

@SpringBootTest
@ActiveProfiles("test")
class AuthServiceTest {

    @Autowired
    private AuthService authService;

    @MockitoBean
    private JwtProvider jwtProvider;

    @MockitoBean
    private CookieUtil cookieUtil;

    @MockitoBean
    private RefreshTokenUtil refreshTokenUtil;

    private static final String REFRESH_TOKEN = "test-refresh-token";
    private static final String REFRESH_TOKEN_HASH = HashUtil.sha256(REFRESH_TOKEN);
    private static final String NEW_REFRESH_TOKEN = "new-refresh-token";
    private static final String NEW_ACCESS_TOKEN = "new-access-token";
    private static final Long USER_ID = 1L;
    private static final Role ROLE = Role.USER;

    @Nested
    @DisplayName("reissue 호출 시")
    class WhenReissue {

        @Test
        @DisplayName("유효한 리프레시 토큰이면 토큰이 재발급된다")
        void givenValidRefreshToken_whenReissue_thenRotatesTokens() {
            // given
            HttpServletRequest request = mock(HttpServletRequest.class);
            HttpServletResponse response = mock(HttpServletResponse.class);

            RefreshTokenValueResponse value = RefreshTokenValueResponse.builder()
                    .userId(USER_ID)
                    .role(ROLE)
                    .build();

            given(cookieUtil.getRefreshTokenFromCookie(request)).willReturn(REFRESH_TOKEN);
            given(refreshTokenUtil.findValue(REFRESH_TOKEN_HASH)).willReturn(Optional.of(value));
            given(jwtProvider.generateAccessToken(USER_ID, ROLE)).willReturn(NEW_ACCESS_TOKEN);

            // when
            authService.reissue(request, response);

            // then
            then(refreshTokenUtil).should().delete(REFRESH_TOKEN_HASH);
            then(refreshTokenUtil).should().save(eq(USER_ID), eq(ROLE), any());
            then(cookieUtil).should().addRefreshTokenCookie(eq(response), any());
            then(cookieUtil).should().addAccessTokenCookie(response, NEW_ACCESS_TOKEN);
        }

        @Test
        @DisplayName("리프레시 토큰 쿠키가 없으면 예외가 발생하고 쿠키가 초기화된다")
        void givenNoRefreshTokenCookie_whenReissue_thenThrowsAndClearsCookies() {
            // given
            HttpServletRequest request = mock(HttpServletRequest.class);
            HttpServletResponse response = mock(HttpServletResponse.class);

            given(cookieUtil.getRefreshTokenFromCookie(request)).willReturn(null);

            // when & then
            assertThatThrownBy(() -> authService.reissue(request, response))
                    .isInstanceOf(GlobalException.class)
                    .extracting("errorCode")
                    .isEqualTo(ErrorCode.REFRESH_TOKEN_EXPIRED);

            then(cookieUtil).should().clearRefreshTokenCookie(response);
            then(cookieUtil).should().clearAccessTokenCookie(response);
        }

        @Test
        @DisplayName("Redis에 리프레시 토큰이 없으면 예외가 발생하고 쿠키가 초기화된다")
        void givenExpiredRefreshToken_whenReissue_thenThrowsAndClearsCookies() {
            // given
            HttpServletRequest request = mock(HttpServletRequest.class);
            HttpServletResponse response = mock(HttpServletResponse.class);

            given(cookieUtil.getRefreshTokenFromCookie(request)).willReturn(REFRESH_TOKEN);
            given(refreshTokenUtil.findValue(REFRESH_TOKEN_HASH)).willReturn(Optional.empty());

            // when & then
            assertThatThrownBy(() -> authService.reissue(request, response))
                    .isInstanceOf(GlobalException.class)
                    .extracting("errorCode")
                    .isEqualTo(ErrorCode.REFRESH_TOKEN_EXPIRED);

            then(cookieUtil).should().clearRefreshTokenCookie(response);
            then(cookieUtil).should().clearAccessTokenCookie(response);
        }
    }

    @Nested
    @DisplayName("logout 호출 시")
    class WhenLogout {

        @Test
        @DisplayName("리프레시 토큰이 있으면 Redis에서 삭제하고 쿠키를 초기화한다")
        void givenExistingRefreshToken_whenLogout_thenDeletesAndClearsCookies() {
            // given
            HttpServletRequest request = mock(HttpServletRequest.class);
            HttpServletResponse response = mock(HttpServletResponse.class);

            given(cookieUtil.getRefreshTokenFromCookie(request)).willReturn(REFRESH_TOKEN);

            // when
            authService.logout(request, response);

            // then
            then(refreshTokenUtil).should().delete(REFRESH_TOKEN_HASH);
            then(cookieUtil).should().clearRefreshTokenCookie(response);
            then(cookieUtil).should().clearAccessTokenCookie(response);
        }

        @Test
        @DisplayName("리프레시 토큰이 없어도 쿠키는 초기화된다")
        void givenNoRefreshToken_whenLogout_thenOnlyClearsCookies() {
            // given
            HttpServletRequest request = mock(HttpServletRequest.class);
            HttpServletResponse response = mock(HttpServletResponse.class);

            given(cookieUtil.getRefreshTokenFromCookie(request)).willReturn(null);

            // when
            authService.logout(request, response);

            // then
            then(refreshTokenUtil).should(never()).delete(any());
            then(cookieUtil).should().clearRefreshTokenCookie(response);
            then(cookieUtil).should().clearAccessTokenCookie(response);
        }
    }
}