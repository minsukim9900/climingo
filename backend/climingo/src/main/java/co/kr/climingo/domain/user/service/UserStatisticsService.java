package co.kr.climingo.domain.user.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.repository.TypeCountDto;
import co.kr.climingo.domain.climbing.history.repository.UserProblemCountRepository;
import co.kr.climingo.domain.climbing.history.repository.UserProblemRepository;
import co.kr.climingo.domain.climbing.history.repository.UserProblemTypeCountRepository;
import co.kr.climingo.domain.climbing.problemtype.entity.ProblemTypeKey;
import co.kr.climingo.domain.user.dto.response.GetCachedAiChatResponse;
import co.kr.climingo.domain.user.dto.response.GetUserStatisticsResponse;
import co.kr.climingo.domain.user.dto.response.ProblemTypeCountsResponse;
import co.kr.climingo.domain.user.dto.response.ProblemTypeInfo;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class UserStatisticsService {

    private final UserRepository userRepository;
    private final UserProblemRepository userProblemRepository;
    private final UserProblemCountRepository userProblemCountRepository;
    private final UserProblemTypeCountRepository userProblemTypeCountRepository;
    private final UserAiChatCacheService userAiChatCacheService;

    public GetUserStatisticsResponse findUserStatistics(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_NOT_FOUND));

        LocalDate today = LocalDate.now();
        LocalDate firstDayOfMonth = today.withDayOfMonth(1);

        // 배치 처리된 집계 (오늘 이전까지)
        long historicalTotal = userProblemCountRepository
                .sumTotalByUserAndSolvedDateBefore(user, today);

        long historicalMonthly = userProblemCountRepository
                .sumMonthlyByUserAndSolvedDateBetween(user, firstDayOfMonth, today);

        List<TypeCountDto> historicalTypeCounts = userProblemTypeCountRepository
                .findTypeCountSumByUserAndSolvedDateBefore(user, today);

        // 오늘 실시간 데이터
        long realtimeCount = userProblemRepository
                .countByUserAndStatusAndCompletedDate(
                        user,
                        ProblemStatus.SUCCESS,
                        today
                );

        List<TypeCountDto> realtimeTypeCounts = userProblemRepository
                .findTypeCountsByUserAndStatusAndCompletedDate(
                        user,
                        ProblemStatus.SUCCESS,
                        today
                );

        long totalCount = historicalTotal + realtimeCount;
        long monthlyCount = historicalMonthly + realtimeCount;

        Map<ProblemTypeKey, Long> typeCountMap = new EnumMap<>(ProblemTypeKey.class);
        Map<ProblemTypeKey, Long> typeIdMap = new EnumMap<>(ProblemTypeKey.class);

        for (ProblemTypeKey key : ProblemTypeKey.values()) {
            typeCountMap.put(key, 0L);
        }

        mergeTypeCounts(typeCountMap, typeIdMap, historicalTypeCounts);
        mergeTypeCounts(typeCountMap, typeIdMap, realtimeTypeCounts);

        ProblemTypeCountsResponse completedProblems =
                ProblemTypeCountsResponse.fromTypeCountMap(typeCountMap);

        List<ProblemTypeInfo> strength = typeCountMap.entrySet().stream()
                .filter(e -> e.getValue() > 0)
                .sorted(Map.Entry.<ProblemTypeKey, Long>comparingByValue(Comparator.reverseOrder()))
                .limit(3)
                .map(e -> new ProblemTypeInfo(
                        typeIdMap.get(e.getKey()),
                        e.getKey().name().toLowerCase()
                ))
                .toList();

        List<ProblemTypeInfo> focus = typeCountMap.entrySet().stream()
                .filter(e -> e.getValue() > 0)
                .sorted(Map.Entry.comparingByValue())
                .limit(3)
                .map(e -> new ProblemTypeInfo(
                        typeIdMap.get(e.getKey()),
                        e.getKey().name().toLowerCase()
                ))
                .toList();

        GetCachedAiChatResponse cachedAiChat = userAiChatCacheService.findCache(userId).orElse(null);

        return GetUserStatisticsResponse.of(
                user,
                totalCount,
                monthlyCount,
                completedProblems,
                strength,
                focus,
                cachedAiChat
        );
    }

    private void mergeTypeCounts(
            Map<ProblemTypeKey, Long> typeCountMap,
            Map<ProblemTypeKey, Long> typeIdMap,
            List<TypeCountDto> dtos
    ) {
        for (TypeCountDto dto : dtos) {
            try {
                ProblemTypeKey key = ProblemTypeKey.valueOf(dto.typeName().toUpperCase());
                typeCountMap.merge(key, dto.count(), Long::sum);
                typeIdMap.putIfAbsent(key, dto.problemTypeId());
            } catch (IllegalArgumentException ignored) {
                // 도메인에 없는 유형은 무시
            }
        }
    }
}