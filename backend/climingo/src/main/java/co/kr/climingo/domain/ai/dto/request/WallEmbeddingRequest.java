package co.kr.climingo.domain.ai.dto.request;

import java.util.List;

public record WallEmbeddingRequest(
        List<ClimbingWallImage> climbingWallImages
) {
    public static WallEmbeddingRequest of(List<ClimbingWallImage> climbingWallImages) {
        return new WallEmbeddingRequest(climbingWallImages);
    }

    public record ClimbingWallImage(
            Long climbingCenterWallImageId,
            String objectKey
    ) {
        public static ClimbingWallImage of(Long climbingCenterWallImageId, String objectKey) {
            return new ClimbingWallImage(climbingCenterWallImageId, objectKey);
        }
    }
}