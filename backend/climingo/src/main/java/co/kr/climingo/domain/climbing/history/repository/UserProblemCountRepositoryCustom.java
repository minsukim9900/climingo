package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.user.entity.User;

import java.time.LocalDate;

public interface UserProblemCountRepositoryCustom {

    long sumTotalByUserAndSolvedDateBefore(User user, LocalDate cutoffDate);

    long sumMonthlyByUserAndSolvedDateBetween(User user, LocalDate startDate, LocalDate cutoffDate);
}
