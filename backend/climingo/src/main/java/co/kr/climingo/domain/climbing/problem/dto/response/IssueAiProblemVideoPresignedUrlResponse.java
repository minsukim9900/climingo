package co.kr.climingo.domain.climbing.problem.dto.response;

public record IssueAiProblemVideoPresignedUrlResponse(
        Long aiProblemVideoId,
        String uploadUrl,
        String objectKey
) {
    public static IssueAiProblemVideoPresignedUrlResponse of(
            Long aiProblemVideoId,
            String uploadUrl,
            String objectKey
    ) {
        return new IssueAiProblemVideoPresignedUrlResponse(
                aiProblemVideoId,
                uploadUrl,
                objectKey
        );
    }
}