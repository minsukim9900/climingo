package co.kr.climingo.domain.climbing.problem.repository;

import co.kr.climingo.domain.climbing.problem.entity.AiProblemVideo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AiProblemVideoRepository extends JpaRepository<AiProblemVideo, Long> {

    Optional<AiProblemVideo> findFirstByProblemIdAndMinHeightLessThanEqualAndMaxHeightGreaterThanEqualOrderByIdDesc(
            Long problemId,
            Integer minHeight,
            Integer maxHeight
    );
}