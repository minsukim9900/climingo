package co.kr.climingo.domain.climbing.problem.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record CreateAiProblemVideoRequest(

        @NotNull(message = "문제 ID는 필수입니다.")
        Long problemId,

        @NotNull(message = "최소 키는 필수입니다.")
        @Positive(message = "최소 키는 0보다 커야 합니다.")
        Integer minHeight,

        @NotNull(message = "최대 키는 필수입니다.")
        @Positive(message = "최대 키는 0보다 커야 합니다.")
        Integer maxHeight,

        @NotBlank(message = "AI 문제 영상 objectKey는 필수입니다.")
        String aiProblemObjectKey
) {
}