package co.kr.climingo.domain.user.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.repository.TypeCountProjection;
import co.kr.climingo.domain.climbing.history.repository.UserProblemRepository;
import co.kr.climingo.domain.climbing.history.repository.UserProblemCountRepository;
import co.kr.climingo.domain.climbing.history.repository.UserProblemTypeCountRepository;
import co.kr.climingo.domain.climbing.problemtype.entity.ProblemTypeKey;
import co.kr.climingo.domain.user.dto.response.GetUserStatisticsResponse;
import co.kr.climingo.domain.user.dto.response.ProblemTypeCountsResponse;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class UserStatisticsService {

    private static final LocalTime BATCH_TIME = LocalTime.of(2, 0);

    private final UserRepository userRepository;
    private final UserProblemRepository userProblemRepository;
    private final UserProblemCountRepository userProblemCountRepository;
    private final UserProblemTypeCountRepository userProblemTypeCountRepository;

    public GetUserStatisticsResponse findUserStatistics(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_NOT_FOUND));

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime lastBatchTime = resolveLastBatchTime(now);
        LocalDate historicalCutoffDate = lastBatchTime.toLocalDate();
        LocalDate firstDayOfMonth = now.toLocalDate().withDayOfMonth(1);

        // 배치 처리된 집계 (DB에서 직접 합산)
        long historicalTotal = userProblemCountRepository
                .sumTotalByUserAndSolvedDateBefore(user, historicalCutoffDate);
        long historicalMonthly = userProblemCountRepository
                .sumMonthlyByUserAndSolvedDateBetween(user, firstDayOfMonth, historicalCutoffDate);
        List<TypeCountProjection> historicalTypeCounts = userProblemTypeCountRepository
                .findTypeCountSumByUserAndSolvedDateBefore(user, historicalCutoffDate);

        // 마지막 배치 이후 실시간 데이터
        long realtimeCount = userProblemRepository.countByUserAndStatusAndCompletedAtBetween(
                user, ProblemStatus.SUCCESS, lastBatchTime, now);
        List<TypeCountProjection> realtimeTypeCounts = userProblemRepository
                .findTypeCountsByUserAndStatusAndCompletedAtBetween(
                        user, ProblemStatus.SUCCESS, lastBatchTime, now);

        long totalCount = historicalTotal + realtimeCount;
        long monthlyCount = historicalMonthly + realtimeCount;

        // 유형별 합산 (ProblemTypeKey enum 기준)
        Map<ProblemTypeKey, Long> typeCountMap = new EnumMap<>(ProblemTypeKey.class);
        for (ProblemTypeKey key : ProblemTypeKey.values()) {
            typeCountMap.put(key, 0L);
        }
        mergeTypeCounts(typeCountMap, historicalTypeCounts);
        mergeTypeCounts(typeCountMap, realtimeTypeCounts);

        ProblemTypeCountsResponse completedProblems = ProblemTypeCountsResponse.fromTypeCountMap(typeCountMap);

        List<String> strength = typeCountMap.entrySet().stream()
                .filter(e -> e.getValue() > 0)
                .sorted(Map.Entry.<ProblemTypeKey, Long>comparingByValue(Comparator.reverseOrder()))
                .limit(3)
                .map(e -> e.getKey().name().toLowerCase())
                .toList();

        List<String> focus = typeCountMap.entrySet().stream()
                .filter(e -> e.getValue() > 0)
                .sorted(Map.Entry.comparingByValue())
                .limit(3)
                .map(e -> e.getKey().name().toLowerCase())
                .toList();

        return GetUserStatisticsResponse.of(user, totalCount, monthlyCount, completedProblems, strength, focus);
    }

    // 새벽 2시 기준으로 마지막 배치 실행 시간 계산
    private LocalDateTime resolveLastBatchTime(LocalDateTime now) {

        if (now.toLocalTime().isBefore(BATCH_TIME)) {
            return now.toLocalDate().minusDays(1).atTime(BATCH_TIME);
        }

        return now.toLocalDate().atTime(BATCH_TIME);
    }

    private void mergeTypeCounts(Map<ProblemTypeKey, Long> typeCountMap, List<TypeCountProjection> projections) {

        for (TypeCountProjection projection : projections) {
            try {
                ProblemTypeKey key = ProblemTypeKey.valueOf(projection.getTypeName().toUpperCase());
                typeCountMap.merge(key, projection.getCount(), Long::sum);
            } catch (IllegalArgumentException ignored) {
                // 도메인에 없는 유형은 무시
            }
        }
    }
}
