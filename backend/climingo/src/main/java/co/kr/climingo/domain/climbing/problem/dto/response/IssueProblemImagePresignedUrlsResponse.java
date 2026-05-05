package co.kr.climingo.domain.climbing.problem.dto.response;

import java.util.List;

public record IssueProblemImagePresignedUrlsResponse(Long problemId, List<ProblemImagePresignedUrlResponse> images) {
    public static IssueProblemImagePresignedUrlsResponse of(
            Long problemId,
            List<ProblemImagePresignedUrlResponse> images
    ) {
        return new IssueProblemImagePresignedUrlsResponse(problemId, images);
    }
}



