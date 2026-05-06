package co.kr.climingo.domain.climbing.problemtype.repository;

import co.kr.climingo.domain.climbing.problemtype.entity.ProblemType;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProblemTypeRepository extends JpaRepository<ProblemType, Long> {
}
