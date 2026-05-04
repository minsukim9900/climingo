package co.kr.climingo.domain.climbing.center.dto.response;

import java.util.List;

public record IssueWallImagePresignedUrlsResponse(
        Long climbingCenterWallId,
        List<WallImagePresignedUrlResponse> images
) {
    public static IssueWallImagePresignedUrlsResponse of(
            Long climbingCenterWallId,
            List<WallImagePresignedUrlResponse> images
    ) {
        return new IssueWallImagePresignedUrlsResponse(climbingCenterWallId, images);
    }
}
