package co.kr.climingo.domain.user.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record UpdateReachRequest(
        @NotNull(message = "팔 길이 정보는 필수입니다.")
        @Min(value = 100, message = "올바른 팔 길이를 입력해주세요.")
        @Max(value = 250, message = "올바른 팔 길이를 입력해주세요.")
        Integer reach
) {
}
