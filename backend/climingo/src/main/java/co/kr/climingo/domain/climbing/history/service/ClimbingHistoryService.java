package co.kr.climingo.domain.climbing.history.service;

import co.kr.climingo.domain.climbing.history.dto.response.*;
import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.climbing.history.repository.UserProblemCountRepository;
import co.kr.climingo.domain.climbing.history.repository.UserProblemRepository;
import co.kr.climingo.domain.climbing.problemtype.repository.ProblemTypeMappingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ClimbingHistoryService {

    private final Integer BATCH_START_HOUR = 2;

    private final UserProblemRepository userProblemRepository;
    private final UserProblemCountRepository userProblemCountRepository;
    private final ProblemTypeMappingRepository problemTypeMappingRepository;

    public FetchDailyClimbingRecordResponse fetchDailyClimbingRecord(
            Long userId,
            int year,
            int month,
            int day
    ){
        LocalDate date = LocalDate.of(year, month, day);
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime startOfNextDay = date.plusDays(1).atStartOfDay();

        List<UserProblem> dailyUserProblems = userProblemRepository
                .findByUserIdAndStatusAndCompletedAtBetween(
                        userId,
                        ProblemStatus.SUCCESS,
                        startOfDay,
                        startOfNextDay
                );

        int monthlyTotalCount = calculateMonthlyTotalCount(userId, year, month);

        List<UserVideoResponse> videos = dailyUserProblems.stream()
                .map(UserVideoResponse::of)
                .toList();

        List<ProblemResponse> problems = dailyUserProblems.stream()
                .map(UserProblem::getProblem)
                .distinct()
                .map(problemId -> ProblemResponse.of(
                        problemId,
                        problemTypeMappingRepository.findByProblemId(problemId.getId())
                ))
                .toList();

        return FetchDailyClimbingRecordResponse.of(monthlyTotalCount, videos, problems);
    }

    public FetchMonthlyClimbingRecordResponse fetchMonthlyClimbingRecord(Long userId, int year, int month) {
        YearMonth yearMonth = YearMonth.of(year, month);

        if (yearMonth.isAfter(YearMonth.now())) {
            return FetchMonthlyClimbingRecordResponse.of(0, List.of());
        }

        List<DailyCountResponse> dailyCounts = fetchDailyCounts(userId, year, month);

        int monthlyTotalCount = dailyCounts.stream()
                .mapToInt(DailyCountResponse::count)
                .sum();

        return FetchMonthlyClimbingRecordResponse.of(monthlyTotalCount, dailyCounts);
    }

    private int calculateMonthlyTotalCount(Long userId, int year, int month) {

        return fetchDailyCounts(userId, year, month).stream()
                .mapToInt(DailyCountResponse::count)
                .sum();
    }

    private List<DailyCountResponse> fetchDailyCounts(Long userId, int year, int month) {
        YearMonth yearMonth = YearMonth.of(year, month);

        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.plusMonths(1).atDay(1);
        LocalDate today = LocalDate.now();
        LocalDate batchCutoff = getBatchCutoffDate();

        List<DailyCountResponse> dailyCounts = new ArrayList<>();

        if (!batchCutoff.isBefore(startDate)) {
            LocalDate batchRangeEnd = batchCutoff.isAfter(endDate) ? endDate : batchCutoff;

            userProblemCountRepository
                    .findByUserIdAndSolvedDateBetween(userId, startDate, batchRangeEnd)
                    .stream()
                    .filter(c -> c.getSolvedCount() >= 1)
                    .map(c -> DailyCountResponse.of(c.getSolvedDate(), c.getSolvedCount()))
                    .forEach(dailyCounts::add);
        }

        LocalDate directStart = batchCutoff.plusDays(1);
        if (!directStart.isAfter(today) && !directStart.isAfter(endDate)) {
            LocalDate directEnd = today.isAfter(endDate) ? endDate : today;

            userProblemRepository
                    .findByUserIdAndStatusAndCompletedAtBetween(
                            userId,
                            ProblemStatus.SUCCESS,
                            directStart.atStartOfDay(),
                            directEnd.plusDays(1).atStartOfDay()
                    )
                    .stream()
                    .collect(Collectors.groupingBy(p -> p.getCompletedAt().toLocalDate(), Collectors.counting()))
                    .entrySet().stream()
                    .filter(e -> e.getValue() >= 1)
                    .map(e -> DailyCountResponse.of(e.getKey(), e.getValue().intValue()))
                    .forEach(dailyCounts::add);
        }

        dailyCounts.sort(Comparator.comparing(DailyCountResponse::date));

        return dailyCounts;
    }

    private LocalDate getBatchCutoffDate() {
        LocalDateTime now = LocalDateTime.now();
        LocalTime batchTime = LocalTime.of(BATCH_START_HOUR, 0);

        if (now.toLocalTime().isBefore(batchTime)) {
            // 아직 오늘 배치 안 돌았으므로 그제까지만 신뢰
            return now.toLocalDate().minusDays(2);
        } else {
            // 오늘 배치 완료, 어제까지 신뢰
            return now.toLocalDate().minusDays(1);
        }
    }
}
