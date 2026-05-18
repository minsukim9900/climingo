package co.kr.climingo.domain.climbing.problem.dto.response;

import co.kr.climingo.domain.climbing.problem.entity.AiProblemVideo;

public record AiProblemVideoResponse(
        Long aiProblemVideoId,
        Long problemId,
        Integer minHeight,
        Integer maxHeight,
        String aiProblemUrl
) {
    public static AiProblemVideoResponse of(
            AiProblemVideo aiProblemVideo,
            String aiProblemUrl
    ) {
        return new AiProblemVideoResponse(
                aiProblemVideo.getId(),
                aiProblemVideo.getProblem().getId(),
                aiProblemVideo.getMinHeight(),
                aiProblemVideo.getMaxHeight(),
                aiProblemUrl
        );
    }
}