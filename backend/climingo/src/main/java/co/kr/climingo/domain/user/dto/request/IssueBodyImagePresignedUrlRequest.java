package co.kr.climingo.domain.user.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public record IssueBodyImagePresignedUrlRequest(
        @NotBlank String contentType,
        @NotBlank String fileExt,
        @Positive long fileSize
) {}
