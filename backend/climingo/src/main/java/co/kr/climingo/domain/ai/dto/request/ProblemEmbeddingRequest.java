package co.kr.climingo.domain.ai.dto.request;

import java.util.List;

public record ProblemEmbeddingRequest(
        List<ProblemTopImage> problemTopImages
) {
    public static ProblemEmbeddingRequest of(List<ProblemTopImage> problemTopImages) {
        return new ProblemEmbeddingRequest(problemTopImages);
    }

    public record ProblemTopImage(
            Long problemTopEmbeddingId,
            String objectKey
    ) {
        public static ProblemTopImage of(Long problemTopEmbeddingId, String objectKey) {
            return new ProblemTopImage(problemTopEmbeddingId, objectKey);
        }
    }
}