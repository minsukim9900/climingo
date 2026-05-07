package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.user.entity.User;

import java.time.LocalDate;
import java.util.List;

public interface UserProblemTypeCountRepositoryCustom {

    List<TypeCountDto> findTypeCountSumByUserAndSolvedDateBefore(User user, LocalDate cutoffDate);
}
