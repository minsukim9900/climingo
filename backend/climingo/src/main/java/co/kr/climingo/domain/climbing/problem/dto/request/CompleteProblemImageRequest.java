package co.kr.climingo.domain.climbing.problem.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CompleteProblemImageRequest(
        @NotNull
        Long problemTopEmbeddingId,

        @NotBlank
        String objectKey
) {
}