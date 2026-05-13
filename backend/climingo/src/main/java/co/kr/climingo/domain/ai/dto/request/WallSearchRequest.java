package co.kr.climingo.domain.ai.dto.request;

public record WallSearchRequest(
        String objectKey
) {
    public static WallSearchRequest of(String objectKey) {
        return new WallSearchRequest(objectKey);
    }
}
