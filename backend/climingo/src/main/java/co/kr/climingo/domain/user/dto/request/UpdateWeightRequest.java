package co.kr.climingo.domain.user.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record UpdateWeightRequest(
        @NotNull(message = "몸무게 정보는 필수입니다.")
        @Min(value = 30, message = "올바른 몸무게를 입력해주세요.")
        @Max(value = 200, message = "올바른 몸무게를 입력해주세요.")
        Integer weight
) {
}
