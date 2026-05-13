package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface UserProblemRepository extends JpaRepository<UserProblem, Long>, UserProblemRepositoryCustom {

    long countByUserAndStatus(
            User user,
            ProblemStatus status
    );

    long countByUserAndStatusAndCompletedDate(
            User user,
            ProblemStatus status,
            LocalDate completedDate
    );

    long countByUserAndStatusAndCompletedDateBetween(
            User user,
            ProblemStatus status,
            LocalDate from,
            LocalDate to
    );

    List<UserProblem> findByUserIdAndStatusAndCompletedDate(
            Long userId,
            ProblemStatus status,
            LocalDate completedDate
    );

    List<UserProblem> findByUserIdAndStatusAndCompletedDateBetween(
            Long userId,
            ProblemStatus status,
            LocalDate from,
            LocalDate to
    );

    List<UserProblem> findByUserIdAndCompletedDateOrderByIdAsc(
            Long userId,
            LocalDate completedDate
    );

    List<UserProblem> findByUserIdAndCompletedDateBetweenOrderByCompletedDateAscIdAsc(
            Long userId,
            LocalDate from,
            LocalDate to
    );

    long countByUserIdAndCompletedDateBetween(
            Long userId,
            LocalDate from,
            LocalDate to
    );
}