package co.kr.climingo.domain.user.dto.request;

import jakarta.validation.constraints.*;

public record UpdateHeightRequest(
        @NotBlank(message = "키 정보는 필수입니다.")
        @Pattern(regexp = "^(1[0-9]{2}|2[0-4][0-9]|250)$", message = "올바른 키를 입력해주세요. (100~250)")
        String height
) {
        public Integer parsedHeight() {
                return Integer.parseInt(this.height);
        }
}
