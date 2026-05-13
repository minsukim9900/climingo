package co.kr.climingo.domain.climbing.problem.repository;

import co.kr.climingo.domain.climbing.center.dto.response.SearchWallProblemResponse;

import java.util.List;

public interface ProblemTopEmbeddingRepositoryCustom {
    List<SearchWallProblemResponse> findDefaultProblemTopImagesByWallId(Long climbingCenterWallId);
}
