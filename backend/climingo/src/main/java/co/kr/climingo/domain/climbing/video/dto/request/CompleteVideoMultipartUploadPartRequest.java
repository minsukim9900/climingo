package co.kr.climingo.domain.climbing.video.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record CompleteVideoMultipartUploadPartRequest(

        @NotNull
        @Positive
        Integer partNumber,

        @NotBlank
        String etag
) {
}