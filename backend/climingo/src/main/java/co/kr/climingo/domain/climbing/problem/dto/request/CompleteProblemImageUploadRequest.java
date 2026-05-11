package co.kr.climingo.domain.climbing.problem.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record CompleteProblemImageUploadRequest(
        @NotNull
        Long problemId,

        @Valid
        @NotEmpty
        List<CompleteProblemImageRequest> images
) {
}