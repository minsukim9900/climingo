package co.kr.climingo.domain.climbing.center.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record WallImageUploadRequest(

        @NotBlank(message = "Content-Type은 필수입니다.")
        String contentType,

        @NotBlank(message = "파일 확장자는 필수입니다.")
        String fileExt,

        @Positive(message = "파일 크기는 0보다 커야 합니다.")
        long fileSize,

        @NotNull(message = "기본 이미지 여부는 필수입니다.")
        Boolean isDefault
) {
}
