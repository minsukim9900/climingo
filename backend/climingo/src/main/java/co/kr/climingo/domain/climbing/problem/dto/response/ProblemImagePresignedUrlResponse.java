package co.kr.climingo.domain.climbing.problem.dto.response;

public record ProblemImagePresignedUrlResponse(
        Long problemTopEmbeddingId,
        String uploadUrl,
        String objectKey,
        String publicUrl
) {
    public static ProblemImagePresignedUrlResponse of(
            Long problemTopEmbeddingId,
            String uploadUrl,
            String objectKey,
            String publicUrl
    ) {
        return new ProblemImagePresignedUrlResponse(
                problemTopEmbeddingId,
                uploadUrl,
                objectKey,
                publicUrl
        );
    }
}
