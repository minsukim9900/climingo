package co.kr.climingo.domain.user.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record SurveyRequest(
        @NotBlank(message = "닉네임은 필수입니다.")
        String nickname,

        @NotBlank(message = "성별은 필수입니다.")
        @Pattern(regexp = "^[MF]$", message = "성별은 M 또는 F여야 합니다.")
        String gender, // 컨트롤러/서비스에서 Enum으로 변환

        @NotBlank(message = "키 정보는 필수입니다.")
        @Pattern(regexp = "^(1[0-9]{2}|2[0-4][0-9]|250)$", message = "올바른 키를 입력해주세요. (100~250)")
        String height,

        @NotBlank(message = "몸무게 정보는 필수입니다.")
        @Pattern(regexp = "^([3-9][0-9]|1[0-9]{2}|200)$", message = "올바른 몸무게를 입력해주세요. (30~200)")
        String weight,

        @NotBlank(message = "리치 정보는 필수입니다.")
        @Pattern(regexp = "^(1[0-9]{2}|2[0-4][0-9]|250)$", message = "올바른 팔 길이를 입력해주세요. (100~250)")
        String reach
) {
        public Integer parsedHeight() {
                return Integer.parseInt(this.height);
        }

        public Integer parsedWeight() {
                return Integer.parseInt(this.weight);
        }
        public Integer parsedReach() {
                return Integer.parseInt(this.reach);
        }
}