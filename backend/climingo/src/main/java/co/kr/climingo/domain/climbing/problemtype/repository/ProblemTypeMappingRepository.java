package co.kr.climingo.domain.climbing.problemtype.repository;

import co.kr.climingo.domain.climbing.problemtype.entity.ProblemTypeMapping;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProblemTypeMappingRepository extends JpaRepository<ProblemTypeMapping, Long> {

    List<ProblemTypeMapping> findByProblemId(Long problemId);

    List<ProblemTypeMapping> findByProblemIdIn(List<Long> problemIds);
}