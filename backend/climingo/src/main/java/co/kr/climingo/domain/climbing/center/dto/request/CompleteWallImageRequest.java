package co.kr.climingo.domain.climbing.center.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CompleteWallImageRequest(
        @NotNull
        Long climbingCenterWallImageId,

        @NotBlank
        String objectKey
) {
}