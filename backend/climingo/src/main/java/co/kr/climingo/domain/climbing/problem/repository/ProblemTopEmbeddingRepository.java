package co.kr.climingo.domain.climbing.problem.repository;

import co.kr.climingo.domain.climbing.problem.entity.ProblemTopEmbedding;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProblemTopEmbeddingRepository extends JpaRepository<ProblemTopEmbedding, Long>,
        ProblemTopEmbeddingRepositoryCustom {
}
