package co.kr.climingo.domain.climbing.history.dto.response;

import java.util.List;

public record FetchSimilarProblemVideosResponse(
        List<SimilarProblemVideoResponse> videos
) {
    public static FetchSimilarProblemVideosResponse of(
            List<SimilarProblemVideoResponse> videos
    ) {
        return new FetchSimilarProblemVideosResponse(videos);
    }
}
