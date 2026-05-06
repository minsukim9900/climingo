package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;

public interface UserProblemRepository extends JpaRepository<UserProblem, Long>, UserProblemRepositoryCustom {

    long countByUserAndStatusAndCompletedAtGreaterThanEqualAndCompletedAtLessThan(
            User user,
            ProblemStatus status,
            LocalDateTime from,
            LocalDateTime to
    );
}
