package co.kr.climingo.domain.user.dto.response;

public record IssueBodyImagePresignedUrlResponse(
        String uploadUrl,
        String objectKey,
        String publicUrl
) {}
