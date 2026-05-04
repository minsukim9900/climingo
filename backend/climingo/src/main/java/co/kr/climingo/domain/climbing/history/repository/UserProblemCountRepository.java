package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.UserProblemCount;
import co.kr.climingo.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;

public interface UserProblemCountRepository extends JpaRepository<UserProblemCount, Long> {

    @Query("SELECT COALESCE(SUM(c.solvedCount), 0) FROM UserProblemCount c " +
            "WHERE c.user = :user AND c.solvedDate < :cutoffDate")
    Long sumTotalByUserAndSolvedDateBefore(@Param("user") User user, @Param("cutoffDate") LocalDate cutoffDate);

    @Query("SELECT COALESCE(SUM(c.solvedCount), 0) FROM UserProblemCount c " +
            "WHERE c.user = :user AND c.solvedDate >= :startDate AND c.solvedDate < :cutoffDate")
    Long sumMonthlyByUserAndSolvedDateBetween(
            @Param("user") User user,
            @Param("startDate") LocalDate startDate,
            @Param("cutoffDate") LocalDate cutoffDate
    );
}
