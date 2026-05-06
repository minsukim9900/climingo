package co.kr.climingo.domain.climbing.center.dto.response;

public record IssueSearchWallImagePresignedUrlResponse(
        String uploadUrl,
        String objectKey,
        String publicUrl
) {
    public static IssueSearchWallImagePresignedUrlResponse of(
            String uploadUrl,
            String objectKey,
            String publicUrl
    ) {
        return new IssueSearchWallImagePresignedUrlResponse(
                uploadUrl,
                objectKey,
                publicUrl
        );
    }
}