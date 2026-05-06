package co.kr.climingo.domain.user.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.repository.TypeCountDto;
import co.kr.climingo.domain.climbing.history.repository.UserProblemCountRepository;
import co.kr.climingo.domain.climbing.history.repository.UserProblemRepository;
import co.kr.climingo.domain.climbing.history.repository.UserProblemTypeCountRepository;
import co.kr.climingo.domain.user.dto.response.GetUserStatisticsResponse;
import co.kr.climingo.domain.user.dto.response.ProblemTypeInfo;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;

@ExtendWith(MockitoExtension.class)
class UserStatisticsServiceTest {

    @InjectMocks
    private UserStatisticsService userStatisticsService;

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserProblemRepository userProblemRepository;

    @Mock
    private UserProblemCountRepository userProblemCountRepository;

    @Mock
    private UserProblemTypeCountRepository userProblemTypeCountRepository;

    @Nested
    @DisplayName("findUserStatistics 메서드")
    class FindUserStatisticsTest {

        @Test
        @DisplayName("배치 집계와 실시간 데이터를 합산하여 totalCount와 monthlyCount를 반환한다")
        void givenHistoricalAndRealtimeData_whenFindUserStatistics_thenReturnsCombinedCounts() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(user.getNickname()).willReturn("testUser");
            given(userRepository.findById(userId)).willReturn(Optional.of(user));

            // 배치 집계: 전체 20건, 이번달 15건
            given(userProblemCountRepository.sumTotalByUserAndSolvedDateBefore(eq(user), any()))
                    .willReturn(20L);
            given(userProblemCountRepository.sumMonthlyByUserAndSolvedDateBetween(eq(user), any(), any()))
                    .willReturn(15L);
            given(userProblemTypeCountRepository.findTypeCountSumByUserAndSolvedDateBefore(eq(user), any()))
                    .willReturn(List.of());

            // 실시간: 3건
            given(userProblemRepository.countByUserAndStatusAndCompletedAtGreaterThanEqualAndCompletedAtLessThan(
                    eq(user), eq(ProblemStatus.SUCCESS), any(LocalDateTime.class), any(LocalDateTime.class)))
                    .willReturn(3L);
            given(userProblemRepository.findTypeCountsByUserAndStatusAndCompletedAtBetween(
                    eq(user), eq(ProblemStatus.SUCCESS), any(LocalDateTime.class), any(LocalDateTime.class)))
                    .willReturn(List.of());

            // when
            GetUserStatisticsResponse response = userStatisticsService.findUserStatistics(userId);

            // then
            assertThat(response.totalCount()).isEqualTo(23L);   // 20 + 3
            assertThat(response.monthlyCount()).isEqualTo(18L); // 15 + 3
            assertThat(response.nickname()).isEqualTo("testUser");
        }

        @Test
        @DisplayName("배치와 실시간 유형별 카운트를 합산하여 completedProblems를 반환한다")
        void givenTypeCountData_whenFindUserStatistics_thenReturnsMergedCompletedProblems() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(user.getNickname()).willReturn("testUser");
            given(userRepository.findById(userId)).willReturn(Optional.of(user));

            given(userProblemCountRepository.sumTotalByUserAndSolvedDateBefore(any(), any())).willReturn(0L);
            given(userProblemCountRepository.sumMonthlyByUserAndSolvedDateBetween(any(), any(), any())).willReturn(0L);

            // 배치: crimp 7건
            TypeCountDto crimpProjection = createProjection("CRIMP", 7L);
            given(userProblemTypeCountRepository.findTypeCountSumByUserAndSolvedDateBefore(eq(user), any()))
                    .willReturn(List.of(crimpProjection));

            // 실시간: crimp 3건 추가
            TypeCountDto realtimeCrimp = createProjection("CRIMP", 3L);
            given(userProblemRepository.countByUserAndStatusAndCompletedAtGreaterThanEqualAndCompletedAtLessThan(any(), any(), any(), any()))
                    .willReturn(3L);
            given(userProblemRepository.findTypeCountsByUserAndStatusAndCompletedAtBetween(any(), any(), any(), any()))
                    .willReturn(List.of(realtimeCrimp));

            // when
            GetUserStatisticsResponse response = userStatisticsService.findUserStatistics(userId);

            // then
            assertThat(response.completedProblems().crimp()).isEqualTo(10L); // 7 + 3
            assertThat(response.completedProblems().pinch()).isEqualTo(0L);
            assertThat(response.completedProblems().pocket()).isEqualTo(0L);
            assertThat(response.completedProblems().sloper()).isEqualTo(0L);
            assertThat(response.completedProblems().balance()).isEqualTo(0L);
            assertThat(response.completedProblems().dynamic()).isEqualTo(0L);
        }

        @Test
        @DisplayName("strength는 합산된 count 내림차순 상위 3개 유형명을 반환한다")
        void givenMultipleTypeCounts_whenFindUserStatistics_thenReturnsTop3Strength() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(user.getNickname()).willReturn("testUser");
            given(userRepository.findById(userId)).willReturn(Optional.of(user));

            given(userProblemCountRepository.sumTotalByUserAndSolvedDateBefore(any(), any())).willReturn(0L);
            given(userProblemCountRepository.sumMonthlyByUserAndSolvedDateBetween(any(), any(), any())).willReturn(0L);
            TypeCountDto crimp1 = createProjection("CRIMP", 10L);
            TypeCountDto pinch1 = createProjection("PINCH", 7L);
            TypeCountDto dynamic1 = createProjection("DYNAMIC", 5L);
            TypeCountDto balance1 = createProjection("BALANCE", 3L);
            TypeCountDto sloper1 = createProjection("SLOPER", 1L);

            given(userProblemTypeCountRepository.findTypeCountSumByUserAndSolvedDateBefore(eq(user), any()))
                    .willReturn(List.of(crimp1, pinch1, dynamic1, balance1, sloper1));
            given(userProblemRepository.countByUserAndStatusAndCompletedAtGreaterThanEqualAndCompletedAtLessThan(any(), any(), any(), any())).willReturn(0L);
            given(userProblemRepository.findTypeCountsByUserAndStatusAndCompletedAtBetween(any(), any(), any(), any()))
                    .willReturn(List.of());

            // when
            GetUserStatisticsResponse response = userStatisticsService.findUserStatistics(userId);

            // then
            assertThat(response.strength()).hasSize(3);
            assertThat(response.strength()).extracting(ProblemTypeInfo::name)
                    .containsExactly("crimp", "pinch", "dynamic");
        }

        @Test
        @DisplayName("focus는 합산된 count 오름차순 하위 3개 유형명을 반환하며 0인 유형은 제외한다")
        void givenMultipleTypeCounts_whenFindUserStatistics_thenReturnsBottom3FocusExcludingZero() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(user.getNickname()).willReturn("testUser");
            given(userRepository.findById(userId)).willReturn(Optional.of(user));

            given(userProblemCountRepository.sumTotalByUserAndSolvedDateBefore(any(), any())).willReturn(0L);
            given(userProblemCountRepository.sumMonthlyByUserAndSolvedDateBetween(any(), any(), any())).willReturn(0L);
            TypeCountDto crimp2 = createProjection("CRIMP", 10L);
            TypeCountDto pinch2 = createProjection("PINCH", 7L);
            TypeCountDto dynamic2 = createProjection("DYNAMIC", 5L);
            TypeCountDto balance2 = createProjection("BALANCE", 3L);
            TypeCountDto sloper2 = createProjection("SLOPER", 1L);

            given(userProblemTypeCountRepository.findTypeCountSumByUserAndSolvedDateBefore(eq(user), any()))
                    .willReturn(List.of(crimp2, pinch2, dynamic2, balance2, sloper2));
            given(userProblemRepository.countByUserAndStatusAndCompletedAtGreaterThanEqualAndCompletedAtLessThan(any(), any(), any(), any())).willReturn(0L);
            given(userProblemRepository.findTypeCountsByUserAndStatusAndCompletedAtBetween(any(), any(), any(), any()))
                    .willReturn(List.of());

            // when
            GetUserStatisticsResponse response = userStatisticsService.findUserStatistics(userId);

            // then
            assertThat(response.focus()).hasSize(3);
            assertThat(response.focus()).extracting(ProblemTypeInfo::name)
                    .containsExactly("sloper", "balance", "dynamic");
        }

        @Test
        @DisplayName("count가 0인 유형은 strength와 focus 모두에서 제외된다")
        void givenZeroCountType_whenFindUserStatistics_thenExcludesFromStrengthAndFocus() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(user.getNickname()).willReturn("testUser");
            given(userRepository.findById(userId)).willReturn(Optional.of(user));

            given(userProblemCountRepository.sumTotalByUserAndSolvedDateBefore(any(), any())).willReturn(0L);
            given(userProblemCountRepository.sumMonthlyByUserAndSolvedDateBetween(any(), any(), any())).willReturn(0L);
            TypeCountDto crimpOnly = createProjection("CRIMP", 5L);
            given(userProblemTypeCountRepository.findTypeCountSumByUserAndSolvedDateBefore(eq(user), any()))
                    .willReturn(List.of(crimpOnly));
            given(userProblemRepository.countByUserAndStatusAndCompletedAtGreaterThanEqualAndCompletedAtLessThan(any(), any(), any(), any())).willReturn(0L);
            given(userProblemRepository.findTypeCountsByUserAndStatusAndCompletedAtBetween(any(), any(), any(), any()))
                    .willReturn(List.of());

            // when
            GetUserStatisticsResponse response = userStatisticsService.findUserStatistics(userId);

            // then
            assertThat(response.strength()).extracting(ProblemTypeInfo::name).doesNotContain("pinch");
            assertThat(response.focus()).extracting(ProblemTypeInfo::name).doesNotContain("pinch");
        }

        @Test
        @DisplayName("aiChat은 null, aiChatStatus는 null, shouldConnectSse는 false로 고정 반환한다")
        void givenAnyUserId_whenFindUserStatistics_thenReturnsFixedAiFields() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(user.getNickname()).willReturn("testUser");
            given(userRepository.findById(userId)).willReturn(Optional.of(user));
            given(userProblemCountRepository.sumTotalByUserAndSolvedDateBefore(any(), any())).willReturn(0L);
            given(userProblemCountRepository.sumMonthlyByUserAndSolvedDateBetween(any(), any(), any())).willReturn(0L);
            given(userProblemTypeCountRepository.findTypeCountSumByUserAndSolvedDateBefore(any(), any()))
                    .willReturn(List.of());
            given(userProblemRepository.countByUserAndStatusAndCompletedAtGreaterThanEqualAndCompletedAtLessThan(any(), any(), any(), any())).willReturn(0L);
            given(userProblemRepository.findTypeCountsByUserAndStatusAndCompletedAtBetween(any(), any(), any(), any()))
                    .willReturn(List.of());

            // when
            GetUserStatisticsResponse response = userStatisticsService.findUserStatistics(userId);

            // then
            assertThat(response.aiChat()).isNull();
            assertThat(response.aiChatStatus()).isNull();
            assertThat(response.shouldConnectSse()).isFalse();
        }

        @Test
        @DisplayName("존재하지 않는 userId면 USER_NOT_FOUND 예외를 던진다")
        void givenNonExistingUserId_whenFindUserStatistics_thenThrowsUserNotFoundException() {

            // given
            Long userId = 999L;
            given(userRepository.findById(userId)).willReturn(Optional.empty());

            // when & then
            assertThatThrownBy(() -> userStatisticsService.findUserStatistics(userId))
                    .isInstanceOf(GlobalException.class)
                    .extracting(e -> ((GlobalException) e).getErrorCode())
                    .isEqualTo(ErrorCode.USER_NOT_FOUND);
        }
    }

    private TypeCountDto createProjection(String typeName, Long count) {

        return new TypeCountDto(null, typeName, count);
    }
}
