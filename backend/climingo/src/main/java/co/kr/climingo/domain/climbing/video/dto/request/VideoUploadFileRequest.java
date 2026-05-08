package co.kr.climingo.domain.climbing.video.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record VideoUploadFileRequest(

        @NotBlank
        String fileName,

        @NotBlank
        String contentType,

        @NotNull
        @Positive
        Long fileSize,

        @Min(0)
        Integer durationSec
) {
}