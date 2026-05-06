package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.UserProblemTypeCount;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserProblemTypeCountRepository extends JpaRepository<UserProblemTypeCount, Long>, UserProblemTypeCountRepositoryCustom {
}
