package co.kr.climingo.domain.user.service;

import co.kr.climingo.auth.service.RefreshTokenService;
import co.kr.climingo.auth.util.RefreshTokenUtil;
import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.common.util.CookieUtil;
import co.kr.climingo.common.util.HashUtil;
import co.kr.climingo.domain.user.dto.request.RegisterNicknameRequest;
import co.kr.climingo.domain.user.dto.request.SurveyRequest;
import co.kr.climingo.domain.user.entity.Gender;
import co.kr.climingo.domain.user.entity.Role;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import co.kr.climingo.domain.user.util.NicknameReservationUtil;
import co.kr.climingo.auth.jwt.JwtProvider;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class UserOnboardingService {

    private final UserRepository userRepository;
    private final NicknameReservationUtil nicknameReservationUtil;
    private final RefreshTokenUtil refreshTokenUtil;
    private final RefreshTokenService refreshTokenService;
    private final JwtProvider jwtProvider;
    private final CookieUtil cookieUtil;

    public void registerNickname(Long userId, RegisterNicknameRequest request) {

        if (userRepository.existsByNickname(request.nickname())) {
            throw new GlobalException(ErrorCode.DUPLICATE_NICKNAME);
        }

        if (nicknameReservationUtil.isReservedByOther(request.nickname(), userId)) {
            throw new GlobalException(ErrorCode.DUPLICATE_NICKNAME);
        }

        nicknameReservationUtil.reserve(userId, request.nickname());
    }

    @Transactional
    public void registerSurvey(Long userId, SurveyRequest request,
                               HttpServletRequest httpRequest, HttpServletResponse httpResponse) {

        String reservedNickname = nicknameReservationUtil.findReservedNickname(userId)
                .orElseThrow(() -> new GlobalException(ErrorCode.NICKNAME_NOT_RESERVED));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_NOT_FOUND));

        user.updateNickname(reservedNickname);
        user.updateBodyInfo(
                Gender.valueOf(request.gender()),
                request.parsedHeight(),
                request.parsedWeight(),
                request.parsedReach()
        );
        user.updateRole(Role.USER);

        nicknameReservationUtil.delete(userId, reservedNickname);

        reissueTokens(user, httpRequest, httpResponse);
    }

    private void reissueTokens(User user, HttpServletRequest httpRequest, HttpServletResponse httpResponse) {

        String oldRefreshToken = cookieUtil.getRefreshTokenFromCookie(httpRequest);
        if (oldRefreshToken != null) {
            refreshTokenUtil.delete(HashUtil.sha256(oldRefreshToken));
        }

        String newRefreshToken = refreshTokenService.issue(user);
        cookieUtil.addRefreshTokenCookie(httpResponse, newRefreshToken);

        String newAccessToken = jwtProvider.generateAccessToken(user.getId(), Role.USER);
        cookieUtil.addAccessTokenCookie(httpResponse, newAccessToken);
    }
}
