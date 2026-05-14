package co.kr.climingo.domain.climbing.history.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.climbing.history.dto.response.DailyCountResponse;
import co.kr.climingo.domain.climbing.history.dto.response.FetchDailyClimbingRecordResponse;
import co.kr.climingo.domain.climbing.history.dto.response.FetchMonthlyClimbingRecordResponse;
import co.kr.climingo.domain.climbing.history.dto.response.UserVideoResponse;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.climbing.history.repository.UserProblemRepository;
import co.kr.climingo.domain.climbing.problemtype.entity.ProblemTypeMapping;
import co.kr.climingo.domain.climbing.problemtype.repository.ProblemTypeMappingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ClimbingHistoryService {

    private final UserProblemRepository userProblemRepository;
    private final ProblemTypeMappingRepository problemTypeMappingRepository;

    public FetchDailyClimbingRecordResponse fetchDailyClimbingRecord(
            Long userId,
            int year,
            int month,
            int day
    ) {
        LocalDate requestDate = createDate(year, month, day);

        validateNotFutureDate(requestDate);

        List<UserProblem> dailyUserProblems = userProblemRepository
                .findByUserIdAndCompletedDateAndDeletedAtIsNullOrderByIdAsc(userId, requestDate);

        int monthlyTotalCount = calculateMonthlyVideoTotalCount(
                userId,
                requestDate
        );

        Map<Long, List<ProblemTypeMapping>> mappingsByProblemId =
                fetchMappingsByProblemId(dailyUserProblems);

        List<UserVideoResponse> videos = dailyUserProblems.stream()
                .map(userProblem -> UserVideoResponse.of(
                        userProblem,
                        getMappings(userProblem, mappingsByProblemId)
                ))
                .toList();

        return FetchDailyClimbingRecordResponse.of(
                monthlyTotalCount,
                videos
        );
    }

    public FetchMonthlyClimbingRecordResponse fetchMonthlyClimbingRecord(
            Long userId,
            int year,
            int month
    ) {
        YearMonth yearMonth = createYearMonth(year, month);

        if (yearMonth.isAfter(YearMonth.now())) {
            return FetchMonthlyClimbingRecordResponse.of(0, List.of());
        }

        List<DailyCountResponse> dailyCounts = fetchDailyCounts(userId, yearMonth);

        int monthlyTotalCount = dailyCounts.stream()
                .mapToInt(DailyCountResponse::count)
                .sum();

        return FetchMonthlyClimbingRecordResponse.of(
                monthlyTotalCount,
                dailyCounts
        );
    }

    private List<DailyCountResponse> fetchDailyCounts(
            Long userId,
            YearMonth yearMonth
    ) {
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        return userProblemRepository
                .findByUserIdAndCompletedDateBetweenAndDeletedAtIsNullOrderByCompletedDateAscIdAsc(
                        userId,
                        startDate,
                        endDate
                )
                .stream()
                .collect(Collectors.groupingBy(
                        UserProblem::getCompletedDate,
                        Collectors.counting()
                ))
                .entrySet()
                .stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> DailyCountResponse.of(
                        entry.getKey(),
                        entry.getValue().intValue()
                ))
                .toList();
    }

    private int calculateMonthlyVideoTotalCount(
            Long userId,
            LocalDate requestDate
    ) {
        YearMonth requestMonth = YearMonth.from(requestDate);

        return (int) userProblemRepository.countByUserIdAndCompletedDateBetweenAndDeletedAtIsNull(
                userId,
                requestMonth.atDay(1),
                requestMonth.atEndOfMonth()
        );
    }

    private Map<Long, List<ProblemTypeMapping>> fetchMappingsByProblemId(
            List<UserProblem> userProblems
    ) {
        List<Long> problemIds = userProblems.stream()
                .map(UserProblem::getProblem)
                .filter(problem -> problem != null)
                .map(problem -> problem.getId())
                .distinct()
                .toList();

        if (problemIds.isEmpty()) {
            return Map.of();
        }

        return problemTypeMappingRepository.findByProblemIdIn(problemIds)
                .stream()
                .collect(Collectors.groupingBy(
                        mapping -> mapping.getProblem().getId()
                ));
    }

    private List<ProblemTypeMapping> getMappings(
            UserProblem userProblem,
            Map<Long, List<ProblemTypeMapping>> mappingsByProblemId
    ) {
        if (userProblem.getProblem() == null) {
            return List.of();
        }

        return mappingsByProblemId.getOrDefault(
                userProblem.getProblem().getId(),
                List.of()
        );
    }

    private LocalDate createDate(
            int year,
            int month,
            int day
    ) {
        try {
            return LocalDate.of(year, month, day);
        } catch (DateTimeException e) {
            throw new GlobalException(ErrorCode.INVALID_REQUEST);
        }
    }

    private YearMonth createYearMonth(
            int year,
            int month
    ) {
        try {
            return YearMonth.of(year, month);
        } catch (DateTimeException e) {
            throw new GlobalException(ErrorCode.INVALID_REQUEST);
        }
    }

    private void validateNotFutureDate(LocalDate requestDate) {
        LocalDate today = LocalDate.now();

        if (requestDate.isAfter(today)) {
            throw new GlobalException(ErrorCode.INVALID_REQUEST);
        }
    }
}