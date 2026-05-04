package co.kr.climingo.domain.climbing.history.service;

import co.kr.climingo.domain.climbing.history.dto.response.DailyCountResponse;
import co.kr.climingo.domain.climbing.history.dto.response.FetchMonthlyClimbingRecordResponse;
import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.climbing.history.repository.UserProblemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    public FetchMonthlyClimbingRecordResponse fetchMonthlyClimbingRecord(Long userId, int year, int month) {
        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.plusMonths(1).atDay(1);

        List<UserProblem> records = userProblemRepository
                .findByUserIdAndStatusAndCompletedDateBetween(userId, ProblemStatus.SUCCESS, startDate, endDate);

        List<DailyCountResponse> dailyCounts = groupByDate(records).entrySet().stream()
                .filter(entry -> entry.getValue() >= 1)
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> DailyCountResponse.of(entry.getKey(), entry.getValue().intValue()))
                .collect(Collectors.toList());

        int monthlyTotalCount = dailyCounts.stream()
                .mapToInt(DailyCountResponse::count)
                .sum();

        return FetchMonthlyClimbingRecordResponse.of(monthlyTotalCount, dailyCounts);
    }

    private Map<LocalDate, Long> groupByDate(List<UserProblem> records) {
        return records.stream()
                .collect(Collectors.groupingBy(UserProblem::getCompletedDate, Collectors.counting()));
    }
}