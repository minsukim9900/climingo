package co.kr.climingo.domain.climbing.center.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record CompleteWallImageUploadRequest(
        @NotNull
        Long climbingCenterWallId,

        @Valid
        @NotEmpty
        List<CompleteWallImageRequest> images
) {
}