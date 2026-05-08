package co.kr.climingo.domain.climbing.history.repository;


import co.kr.climingo.domain.climbing.history.entity.UserProblemCount;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface UserProblemCountRepository extends JpaRepository<UserProblemCount, Long>, UserProblemCountRepositoryCustom {

    List<UserProblemCount> findByUserIdAndSolvedDateBetween(Long userId, LocalDate start, LocalDate end);
}
