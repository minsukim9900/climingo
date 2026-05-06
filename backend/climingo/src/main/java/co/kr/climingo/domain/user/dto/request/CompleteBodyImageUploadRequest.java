package co.kr.climingo.domain.user.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CompleteBodyImageUploadRequest(
        @NotBlank String objectKey
) {}
