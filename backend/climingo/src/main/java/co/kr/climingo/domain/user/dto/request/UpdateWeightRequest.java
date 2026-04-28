package co.kr.climingo.domain.user.dto.request;

import jakarta.validation.constraints.*;

public record UpdateWeightRequest(
        @NotBlank(message = "몸무게 정보는 필수입니다.")
        @Pattern(regexp = "^([3-9][0-9]|1[0-9]{2}|200)$", message = "올바른 몸무게를 입력해주세요. (30~200)")
        String weight
) {
        public Integer parsedWeight() {
                return Integer.parseInt(this.weight);
        }
}
