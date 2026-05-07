package co.kr.climingo.domain.user.dto.response;

public record IssueBodyImagePresignedUrlResponse(
        String uploadUrl,
        String objectKey,
        String publicUrl
) {
    public static IssueBodyImagePresignedUrlResponse of(String uploadUrl, String objectKey, String publicUrl) {
        return new IssueBodyImagePresignedUrlResponse(uploadUrl, objectKey, publicUrl);
    }
}
