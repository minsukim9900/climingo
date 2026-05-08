package co.kr.climingo.domain.climbing.center.dto.response;

public record WallImagePresignedUrlResponse(
        Long climbingCenterWallImageId,
        String uploadUrl,
        String objectKey,
        String publicUrl
) {
    public static WallImagePresignedUrlResponse of(
            Long climbingCenterWallImageId,
            String uploadUrl,
            String objectKey,
            String publicUrl
    ) {
        return new WallImagePresignedUrlResponse(
                climbingCenterWallImageId,
                uploadUrl,
                objectKey,
                publicUrl
        );
    }
}
