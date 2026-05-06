package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.UserProblemCount;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserProblemCountRepository extends JpaRepository<UserProblemCount, Long>, UserProblemCountRepositoryCustom {
}
