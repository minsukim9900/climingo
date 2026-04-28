package co.kr.climingo.domain.user.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record SurveyRequest(
        @NotBlank(message = "닉네임은 필수입니다.")
        String nickname,

        @NotBlank(message = "성별은 필수입니다.")
        @Pattern(regexp = "^[MF]$", message = "성별은 M 또는 F여야 합니다.")
        String gender, // 컨트롤러/서비스에서 Enum으로 변환

        @NotNull(message = "키 정보는 필수입니다.")
        @Min(value = 100, message = "올바른 키를 입력해주세요.")
        @Max(value = 250, message = "올바른 키를 입력해주세요.")
        Integer height,

        @NotNull(message = "몸무게 정보는 필수입니다.")
        @Min(value = 30, message = "올바른 몸무게를 입력해주세요.")
        @Max(value = 200, message = "올바른 몸무게를 입력해주세요.")
        Integer weight,

        @NotNull(message = "팔 길이 정보는 필수입니다.")
        @Min(value = 100, message = "올바른 팔 길이를 입력해주세요.")
        @Max(value = 250, message = "올바른 팔 길이를 입력해주세요.")
        Integer reach
) {
}