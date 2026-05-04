package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface UserProblemRepository extends JpaRepository<UserProblem, Long> {
    /**
     * 특정 사용자의 연/월 범위에서 특정 상태인 UserProblem 목록을 조회한다.
     */
    @Query("""
            SELECT up
            FROM UserProblem up
            WHERE up.user.id = :userId
              AND up.status = :status
              AND up.completedDate >= :startDate
              AND up.completedDate < :endDate
            """)
    List<UserProblem> findByUserIdAndStatusAndCompletedDateBetween(
            @Param("userId") Long userId,
            @Param("status") ProblemStatus status,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
