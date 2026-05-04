package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.UserProblemTypeCount;
import co.kr.climingo.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface UserProblemTypeCountRepository extends JpaRepository<UserProblemTypeCount, Long> {

    @Query("SELECT tc.problemType.name AS typeName, SUM(tc.solvedCount) AS count " +
            "FROM UserProblemTypeCount tc " +
            "WHERE tc.user = :user AND tc.solvedDate < :cutoffDate " +
            "GROUP BY tc.problemType.name")
    List<TypeCountProjection> findTypeCountSumByUserAndSolvedDateBefore(
            @Param("user") User user,
            @Param("cutoffDate") LocalDate cutoffDate
    );
}
