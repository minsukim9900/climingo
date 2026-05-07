package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.user.entity.User;

import java.time.LocalDate;
import java.util.List;

public interface UserProblemRepositoryCustom {

    List<TypeCountDto> findTypeCountsByUserAndStatusAndCompletedDate(
            User user,
            ProblemStatus status,
            LocalDate completedDate
    );
}