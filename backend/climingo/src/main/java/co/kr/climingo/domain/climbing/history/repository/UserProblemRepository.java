package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface UserProblemRepository extends JpaRepository<UserProblem, Long>, UserProblemRepositoryCustom {

    Optional<UserProblem> findByIdAndDeletedAtIsNull(Long id);

    Optional<UserProblem> findByIdAndUserIdAndDeletedAtIsNull(
            Long id,
            Long userId
    );

    long countByUserAndStatusAndDeletedAtIsNull(
            User user,
            ProblemStatus status
    );

    long countByUserAndStatusAndCompletedDateAndDeletedAtIsNull(
            User user,
            ProblemStatus status,
            LocalDate completedDate
    );

    long countByUserAndStatusAndCompletedDateBetweenAndDeletedAtIsNull(
            User user,
            ProblemStatus status,
            LocalDate from,
            LocalDate to
    );

    List<UserProblem> findByUserIdAndStatusAndCompletedDateAndDeletedAtIsNull(
            Long userId,
            ProblemStatus status,
            LocalDate completedDate
    );

    List<UserProblem> findByUserIdAndStatusAndCompletedDateBetweenAndDeletedAtIsNull(
            Long userId,
            ProblemStatus status,
            LocalDate from,
            LocalDate to
    );

    List<UserProblem> findByUserIdAndCompletedDateAndDeletedAtIsNullOrderByIdAsc(
            Long userId,
            LocalDate completedDate
    );

    List<UserProblem> findByUserIdAndCompletedDateBetweenAndDeletedAtIsNullOrderByCompletedDateAscIdAsc(
            Long userId,
            LocalDate from,
            LocalDate to
    );

    long countByUserIdAndCompletedDateBetweenAndDeletedAtIsNull(
            Long userId,
            LocalDate from,
            LocalDate to
    );
}