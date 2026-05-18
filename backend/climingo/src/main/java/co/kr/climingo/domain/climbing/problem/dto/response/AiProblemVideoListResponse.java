package co.kr.climingo.domain.climbing.problem.dto.response;

import java.util.List;

public record AiProblemVideoListResponse(
        List<AiProblemVideoResponse> aiProblemVideos
) {
    public static AiProblemVideoListResponse from(
            List<AiProblemVideoResponse> aiProblemVideos
    ) {
        return new AiProblemVideoListResponse(aiProblemVideos);
    }
}