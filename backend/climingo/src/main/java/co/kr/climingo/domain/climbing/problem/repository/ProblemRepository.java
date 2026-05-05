package co.kr.climingo.domain.climbing.problem.repository;

import co.kr.climingo.domain.climbing.problem.entity.Problem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProblemRepository extends JpaRepository<Problem, Long> {
}
