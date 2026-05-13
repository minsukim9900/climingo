package co.kr.climingo.domain.ai.dto.response;

public record WallSearchResponse(
        Integer statusCode,
        String message,
        WallSearchData data
) {
    public record WallSearchData(
            Long climbingCenterWallId,
            String wallImageObjectKey,
            Double matchScore,
            String embedding
    ) {
    }
}