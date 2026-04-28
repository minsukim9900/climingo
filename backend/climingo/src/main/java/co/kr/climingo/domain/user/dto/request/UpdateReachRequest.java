package co.kr.climingo.domain.user.dto.request;

import jakarta.validation.constraints.*;

public record UpdateReachRequest(
        @NotBlank(message = "리치 정보는 필수입니다.")
        @Pattern(regexp = "^(1[0-9]{2}|2[0-4][0-9]|250)$", message = "올바른 팔 길이를 입력해주세요. (100~250)")
        String reach
) {
        public Integer parsedReach() {
                return Integer.parseInt(this.reach);
        }
}
