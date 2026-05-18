package co.kr.climingo.domain.climbing.history.dto.response;

import java.util.List;

public record FetchSimilarProblemVideosResponse(
        String aiProblemUrl,
        List<SimilarProblemVideoResponse> videos
) {
    public static FetchSimilarProblemVideosResponse of(
            String aiProblemUrl,
            List<SimilarProblemVideoResponse> videos
    ) {
        return new FetchSimilarProblemVideosResponse(
                aiProblemUrl,
                videos
        );
    }
}