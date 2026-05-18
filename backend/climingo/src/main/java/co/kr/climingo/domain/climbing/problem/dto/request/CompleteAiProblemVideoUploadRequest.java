package co.kr.climingo.domain.climbing.problem.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CompleteAiProblemVideoUploadRequest(

        @NotNull(message = "AI 문제 영상 ID는 필수입니다.")
        Long aiProblemVideoId,

        @NotBlank(message = "objectKey는 필수입니다.")
        String objectKey
) {
}