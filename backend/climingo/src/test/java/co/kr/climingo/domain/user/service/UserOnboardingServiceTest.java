package co.kr.climingo.domain.user.service;

import co.kr.climingo.auth.jwt.JwtProvider;
import co.kr.climingo.auth.service.RefreshTokenService;
import co.kr.climingo.auth.util.RefreshTokenUtil;
import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.common.util.CookieUtil;
import co.kr.climingo.domain.user.dto.request.RegisterNicknameRequest;
import co.kr.climingo.domain.user.dto.request.SurveyRequest;
import co.kr.climingo.domain.user.entity.Role;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import co.kr.climingo.domain.user.util.NicknameReservationUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;

@ExtendWith(MockitoExtension.class)
class UserOnboardingServiceTest {

    @InjectMocks
    private UserOnboardingService userOnboardingService;

    @Mock
    private UserRepository userRepository;

    @Mock
    private NicknameReservationUtil nicknameReservationUtil;

    @Mock
    private RefreshTokenUtil refreshTokenUtil;

    @Mock
    private RefreshTokenService refreshTokenService;

    @Mock
    private JwtProvider jwtProvider;

    @Mock
    private CookieUtil cookieUtil;

    @Nested
    @DisplayName("registerNickname 메서드")
    class RegisterNicknameTest {

        @Test
        @DisplayName("사용 가능한 닉네임이면 Redis에 선점 저장한다")
        void givenAvailableNickname_whenRegisterNickname_thenReserves() {

            // given
            Long userId = 1L;
            given(userRepository.existsByNickname("클라이머")).willReturn(false);
            given(nicknameReservationUtil.isReservedByOther("클라이머", userId)).willReturn(false);

            RegisterNicknameRequest request = new RegisterNicknameRequest("클라이머");

            // when
            userOnboardingService.registerNickname(userId, request);

            // then
            then(nicknameReservationUtil).should().reserve(userId, "클라이머");
        }

        @Test
        @DisplayName("DB에 이미 존재하는 닉네임이면 DUPLICATE_NICKNAME 예외를 던진다")
        void givenDuplicateNicknameInDB_whenRegisterNickname_thenThrowsException() {

            // given
            Long userId = 1L;
            given(userRepository.existsByNickname("클라이머")).willReturn(true);

            RegisterNicknameRequest request = new RegisterNicknameRequest("클라이머");

            // when & then
            assertThatThrownBy(() -> userOnboardingService.registerNickname(userId, request))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.DUPLICATE_NICKNAME);

            then(nicknameReservationUtil).should(never()).reserve(anyLong(), anyString());
        }

        @Test
        @DisplayName("다른 사용자가 Redis에 선점한 닉네임이면 DUPLICATE_NICKNAME 예외를 던진다")
        void givenReservedNicknameByOther_whenRegisterNickname_thenThrowsException() {

            // given
            Long userId = 1L;
            given(userRepository.existsByNickname("클라이머")).willReturn(false);
            given(nicknameReservationUtil.isReservedByOther("클라이머", userId)).willReturn(true);

            RegisterNicknameRequest request = new RegisterNicknameRequest("클라이머");

            // when & then
            assertThatThrownBy(() -> userOnboardingService.registerNickname(userId, request))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.DUPLICATE_NICKNAME);

            then(nicknameReservationUtil).should(never()).reserve(anyLong(), anyString());
        }
    }

    @Nested
    @DisplayName("registerSurvey 메서드")
    class RegisterSurveyTest {

        @Test
        @DisplayName("선점된 닉네임이 있으면 신체정보 저장 후 쿠키를 재발급한다")
        void givenReservedNickname_whenRegisterSurvey_thenSavesAndReissuesTokens() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(user.getId()).willReturn(userId);
            given(nicknameReservationUtil.findReservedNickname(userId)).willReturn(Optional.of("클라이머"));
            given(userRepository.findById(userId)).willReturn(Optional.of(user));
            given(cookieUtil.getRefreshTokenFromCookie(any())).willReturn("old-refresh-token");
            given(refreshTokenService.issue(user)).willReturn("new-refresh-token");
            given(jwtProvider.generateAccessToken(userId, Role.USER)).willReturn("new-access-token");

            SurveyRequest request = new SurveyRequest("M", "175", "70", "180");
            HttpServletRequest httpRequest = mock(HttpServletRequest.class);
            HttpServletResponse httpResponse = mock(HttpServletResponse.class);

            // when
            userOnboardingService.registerSurvey(userId, request, httpRequest, httpResponse);

            // then
            then(user).should().updateNickname("클라이머");
            then(user).should().updateBodyInfo(any(), any(), any(), any());
            then(user).should().updateRole(Role.USER);
            then(nicknameReservationUtil).should().delete(userId, "클라이머");
            then(cookieUtil).should().addAccessTokenCookie(any(), anyString());
            then(cookieUtil).should().addRefreshTokenCookie(any(), anyString());
        }

        @Test
        @DisplayName("선점된 닉네임이 없으면 NICKNAME_NOT_RESERVED 예외를 던진다")
        void givenNoReservedNickname_whenRegisterSurvey_thenThrowsException() {

            // given
            Long userId = 1L;
            given(nicknameReservationUtil.findReservedNickname(userId)).willReturn(Optional.empty());

            SurveyRequest request = new SurveyRequest("M", "175", "70", "180");
            HttpServletRequest httpRequest = mock(HttpServletRequest.class);
            HttpServletResponse httpResponse = mock(HttpServletResponse.class);

            // when & then
            assertThatThrownBy(() -> userOnboardingService.registerSurvey(userId, request, httpRequest, httpResponse))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.NICKNAME_NOT_RESERVED);
        }

        @Test
        @DisplayName("존재하지 않는 사용자면 USER_NOT_FOUND 예외를 던진다")
        void givenNonExistingUser_whenRegisterSurvey_thenThrowsException() {

            // given
            Long userId = 999L;
            given(nicknameReservationUtil.findReservedNickname(userId)).willReturn(Optional.of("클라이머"));
            given(userRepository.findById(userId)).willReturn(Optional.empty());

            SurveyRequest request = new SurveyRequest("M", "175", "70", "180");
            HttpServletRequest httpRequest = mock(HttpServletRequest.class);
            HttpServletResponse httpResponse = mock(HttpServletResponse.class);

            // when & then
            assertThatThrownBy(() -> userOnboardingService.registerSurvey(userId, request, httpRequest, httpResponse))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.USER_NOT_FOUND);
        }
    }
}
