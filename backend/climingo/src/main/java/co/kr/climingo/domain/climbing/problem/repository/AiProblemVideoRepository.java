package co.kr.climingo.domain.climbing.problem.repository;

import co.kr.climingo.domain.climbing.problem.entity.AiProblemVideo;
import co.kr.climingo.domain.climbing.problem.entity.AiProblemVideoStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AiProblemVideoRepository extends JpaRepository<AiProblemVideo, Long> {

    Optional<AiProblemVideo> findFirstByProblemIdAndStatusAndMinHeightLessThanEqualAndMaxHeightGreaterThanEqualOrderByIdDesc(
            Long problemId,
            AiProblemVideoStatus status,
            Integer minHeight,
            Integer maxHeight
    );

    List<AiProblemVideo> findAllByProblemIdOrderByMinHeightAscMaxHeightAscIdDesc(
            Long problemId
    );
}