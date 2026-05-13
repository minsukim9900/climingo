package co.kr.climingo.domain.ai.dto.request;

import jakarta.validation.constraints.NotNull;

public record UserProblemResultRequest(
        @NotNull
        Long userId,

        @NotNull
        Long problemId,

        @NotNull
        UserProblemResultState state
) {
}