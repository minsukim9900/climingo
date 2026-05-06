package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.user.entity.User;

import java.time.LocalDateTime;
import java.util.List;

public interface UserProblemRepositoryCustom {

    List<TypeCountDto> findTypeCountsByUserAndStatusAndCompletedAtBetween(
            User user,
            ProblemStatus status,
            LocalDateTime from,
            LocalDateTime to
    );

    List<UserProblem> findByUserIdAndStatusAndCompletedAtBetween(
            Long userId,
            ProblemStatus status,
            LocalDateTime startDate,
            LocalDateTime endDate
    );
}
