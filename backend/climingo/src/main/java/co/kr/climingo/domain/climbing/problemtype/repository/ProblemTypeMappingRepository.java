package co.kr.climingo.domain.climbing.problemtype.repository;

import co.kr.climingo.domain.climbing.problemtype.entity.ProblemTypeMapping;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProblemTypeMappingRepository extends JpaRepository<ProblemTypeMapping, Long> {
}
