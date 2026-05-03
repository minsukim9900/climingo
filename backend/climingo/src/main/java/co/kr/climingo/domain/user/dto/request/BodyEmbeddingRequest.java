package co.kr.climingo.domain.user.dto.request;

public record BodyEmbeddingRequest(
        Long userId,
        Integer height,
        Integer reach,
        Integer weight,
        String objectKey
) {
    public static BodyEmbeddingRequest of(Long userId, Integer height, Integer reach, Integer weight, String objectKey) {

        return new BodyEmbeddingRequest(userId, height, reach, weight, objectKey);
    }
}
