package co.kr.climingo.auth.service;

import co.kr.climingo.auth.dto.response.RefreshTokenValueResponse;
import co.kr.climingo.auth.jwt.JwtProvider;
import co.kr.climingo.auth.util.RefreshTokenUtil;
import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.common.util.CookieUtil;
import co.kr.climingo.common.util.HashUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final JwtProvider jwtProvider;
    private final CookieUtil cookieUtil;
    private final RefreshTokenUtil refreshTokenUtil;

    public void reissue(HttpServletRequest request, HttpServletResponse response) {
        try {
            String oldRefreshToken = extractRefreshToken(request);
            RefreshTokenValueResponse value = getRefreshTokenValue(oldRefreshToken);
            rotateRefreshToken(oldRefreshToken, value, response);
            issueAccessToken(value, response);
        } catch (GlobalException e) {
            clearAuthCookies(response);
            throw e;
        }
    }

    public void logout(HttpServletRequest request, HttpServletResponse response) {
        deleteRefreshTokenIfExists(request);
        clearAuthCookies(response);
    }
    private String extractRefreshToken(HttpServletRequest request) {
        String refreshToken = cookieUtil.getRefreshTokenFromCookie(request);
        if (refreshToken == null) {
            throw new GlobalException(ErrorCode.REFRESH_TOKEN_EXPIRED);
        }
        return refreshToken;
    }

    private RefreshTokenValueResponse getRefreshTokenValue(String refreshToken) {
        return refreshTokenUtil.findValue(HashUtil.sha256(refreshToken))
                .orElseThrow(() -> new GlobalException(ErrorCode.REFRESH_TOKEN_EXPIRED));
    }

    private void rotateRefreshToken(
            String oldRefreshToken,
            RefreshTokenValueResponse value,
            HttpServletResponse response
    ) {
        refreshTokenUtil.delete(HashUtil.sha256(oldRefreshToken));

        String newRefreshToken = UUID.randomUUID().toString();
        refreshTokenUtil.save(
                value.userId(),
                value.role(),
                HashUtil.sha256(newRefreshToken)
        );
        cookieUtil.addRefreshTokenCookie(response, newRefreshToken);
    }

    private void issueAccessToken(RefreshTokenValueResponse value, HttpServletResponse response) {
        String newAccessToken = jwtProvider.generateAccessToken(value.userId(), value.role());
        cookieUtil.addAccessTokenCookie(response, newAccessToken);
    }

    private void deleteRefreshTokenIfExists(HttpServletRequest request) {
        String refreshToken = cookieUtil.getRefreshTokenFromCookie(request);
        if (refreshToken != null) {
            refreshTokenUtil.delete(HashUtil.sha256(refreshToken));
        }
    }

    private void clearAuthCookies(HttpServletResponse response) {
        cookieUtil.clearRefreshTokenCookie(response);
        cookieUtil.clearAccessTokenCookie(response);
    }
}
