package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;

import java.time.LocalDateTime;
import java.util.List;

public interface UserProblemRepositoryCustom {

    List<UserProblem> findByUserIdAndStatusAndCompletedAtBetween(
            Long userId,
            ProblemStatus status,
            LocalDateTime startDate,
            LocalDateTime endDate
    );
}
