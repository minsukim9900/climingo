package co.kr.climingo.domain.user.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.user.dto.request.UpdateHeightRequest;
import co.kr.climingo.domain.user.dto.request.UpdateNicknameRequest;
import co.kr.climingo.domain.user.dto.request.UpdateReachRequest;
import co.kr.climingo.domain.user.dto.request.UpdateWeightRequest;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import co.kr.climingo.domain.user.util.NicknameReservationUtil;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.Mockito.mock;

@ExtendWith(MockitoExtension.class)
class UserProfileServiceTest {

    @InjectMocks
    private UserProfileService userProfileService;

    @Mock
    private UserRepository userRepository;

    @Mock
    private NicknameReservationUtil nicknameReservationUtil;

    @Nested
    @DisplayName("updateNickname 메서드")
    class UpdateNicknameTest {

        @Test
        @DisplayName("현재 닉네임과 동일한 값이면 중복 검사 없이 업데이트한다")
        void givenSameNickname_whenUpdateNickname_thenSkipsDuplicateCheck() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(user.getNickname()).willReturn("testUser");
            given(userRepository.findById(userId)).willReturn(Optional.of(user));

            UpdateNicknameRequest request = new UpdateNicknameRequest("testUser");

            // when
            userProfileService.updateNickname(userId, request);

            // then
            then(userRepository).should().findById(userId);
            then(userRepository).shouldHaveNoMoreInteractions();
            then(user).should().updateNickname("testUser");
        }

        @Test
        @DisplayName("새 닉네임이 DB와 Redis 모두 사용 가능하면 업데이트에 성공한다")
        void givenUniqueNickname_whenUpdateNickname_thenUpdatesSuccessfully() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(user.getNickname()).willReturn("oldNickname");
            given(userRepository.findById(userId)).willReturn(Optional.of(user));
            given(userRepository.existsByNickname("newNickname")).willReturn(false);
            given(nicknameReservationUtil.isReservedByOther("newNickname", userId)).willReturn(false);

            UpdateNicknameRequest request = new UpdateNicknameRequest("newNickname");

            // when
            userProfileService.updateNickname(userId, request);

            // then
            then(user).should().updateNickname("newNickname");
        }

        @Test
        @DisplayName("DB에 이미 존재하는 닉네임이면 DUPLICATE_NICKNAME 예외를 던진다")
        void givenDuplicateNicknameInDB_whenUpdateNickname_thenThrowsException() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(user.getNickname()).willReturn("oldNickname");
            given(userRepository.findById(userId)).willReturn(Optional.of(user));
            given(userRepository.existsByNickname("takenNickname")).willReturn(true);

            UpdateNicknameRequest request = new UpdateNicknameRequest("takenNickname");

            // when & then
            assertThatThrownBy(() -> userProfileService.updateNickname(userId, request))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.DUPLICATE_NICKNAME);
        }

        @Test
        @DisplayName("온보딩 중인 다른 유저가 Redis에 선점한 닉네임이면 DUPLICATE_NICKNAME 예외를 던진다")
        void givenReservedNicknameByOther_whenUpdateNickname_thenThrowsException() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(user.getNickname()).willReturn("oldNickname");
            given(userRepository.findById(userId)).willReturn(Optional.of(user));
            given(userRepository.existsByNickname("reservedNickname")).willReturn(false);
            given(nicknameReservationUtil.isReservedByOther("reservedNickname", userId)).willReturn(true);

            UpdateNicknameRequest request = new UpdateNicknameRequest("reservedNickname");

            // when & then
            assertThatThrownBy(() -> userProfileService.updateNickname(userId, request))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.DUPLICATE_NICKNAME);
        }

        @Test
        @DisplayName("존재하지 않는 사용자면 USER_NOT_FOUND 예외를 던진다")
        void givenNonExistingUser_whenUpdateNickname_thenThrowsException() {

            // given
            given(userRepository.findById(999L)).willReturn(Optional.empty());

            UpdateNicknameRequest request = new UpdateNicknameRequest("nickname");

            // when & then
            assertThatThrownBy(() -> userProfileService.updateNickname(999L, request))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.USER_NOT_FOUND);
        }
    }

    @Nested
    @DisplayName("updateHeight 메서드")
    class UpdateHeightTest {

        @Test
        @DisplayName("유효한 키 값이면 업데이트에 성공한다")
        void givenValidHeight_whenUpdateHeight_thenUpdatesSuccessfully() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(userRepository.findById(userId)).willReturn(Optional.of(user));

            UpdateHeightRequest request = new UpdateHeightRequest("175");

            // when
            userProfileService.updateHeight(userId, request);

            // then
            then(user).should().updateHeight(175);
        }

        @Test
        @DisplayName("존재하지 않는 사용자면 USER_NOT_FOUND 예외를 던진다")
        void givenNonExistingUser_whenUpdateHeight_thenThrowsException() {

            // given
            given(userRepository.findById(999L)).willReturn(Optional.empty());

            UpdateHeightRequest request = new UpdateHeightRequest("175");

            // when & then
            assertThatThrownBy(() -> userProfileService.updateHeight(999L, request))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.USER_NOT_FOUND);
        }
    }

    @Nested
    @DisplayName("updateWeight 메서드")
    class UpdateWeightTest {

        @Test
        @DisplayName("유효한 몸무게 값이면 업데이트에 성공한다")
        void givenValidWeight_whenUpdateWeight_thenUpdatesSuccessfully() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(userRepository.findById(userId)).willReturn(Optional.of(user));

            UpdateWeightRequest request = new UpdateWeightRequest("70");

            // when
            userProfileService.updateWeight(userId, request);

            // then
            then(user).should().updateWeight(70);
        }

        @Test
        @DisplayName("존재하지 않는 사용자면 USER_NOT_FOUND 예외를 던진다")
        void givenNonExistingUser_whenUpdateWeight_thenThrowsException() {

            // given
            given(userRepository.findById(999L)).willReturn(Optional.empty());

            UpdateWeightRequest request = new UpdateWeightRequest("70");

            // when & then
            assertThatThrownBy(() -> userProfileService.updateWeight(999L, request))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.USER_NOT_FOUND);
        }
    }

    @Nested
    @DisplayName("updateReach 메서드")
    class UpdateReachTest {

        @Test
        @DisplayName("유효한 팔 길이 값이면 업데이트에 성공한다")
        void givenValidReach_whenUpdateReach_thenUpdatesSuccessfully() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(userRepository.findById(userId)).willReturn(Optional.of(user));

            UpdateReachRequest request = new UpdateReachRequest("180");

            // when
            userProfileService.updateReach(userId, request);

            // then
            then(user).should().updateReach(180);
        }

        @Test
        @DisplayName("존재하지 않는 사용자면 USER_NOT_FOUND 예외를 던진다")
        void givenNonExistingUser_whenUpdateReach_thenThrowsException() {

            // given
            given(userRepository.findById(999L)).willReturn(Optional.empty());

            UpdateReachRequest request = new UpdateReachRequest("180");

            // when & then
            assertThatThrownBy(() -> userProfileService.updateReach(999L, request))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.USER_NOT_FOUND);
        }
    }
}
