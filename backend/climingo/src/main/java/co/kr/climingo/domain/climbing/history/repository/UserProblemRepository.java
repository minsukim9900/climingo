package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface UserProblemRepository extends JpaRepository<UserProblem, Long> {

    long countByUserAndStatusAndCompletedAtBetween(
            User user,
            ProblemStatus status,
            LocalDateTime from,
            LocalDateTime to
    );

    @Query("SELECT ptm.problemType.name AS typeName, COUNT(up) AS count " +
            "FROM UserProblem up " +
            "JOIN ProblemTypeMapping ptm ON ptm.problem = up.problem " +
            "WHERE up.user = :user AND up.status = :status " +
            "AND up.completedAt >= :from AND up.completedAt < :to " +
            "GROUP BY ptm.problemType.name")
    List<TypeCountProjection> findTypeCountsByUserAndStatusAndCompletedAtBetween(
            @Param("user") User user,
            @Param("status") ProblemStatus status,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to
    );
}
