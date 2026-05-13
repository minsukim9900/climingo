package co.kr.climingo.domain.climbing.center.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CompleteSearchWallImageRequest(

        @NotBlank(message = "objectKey는 필수입니다.")
        String objectKey
) {
}