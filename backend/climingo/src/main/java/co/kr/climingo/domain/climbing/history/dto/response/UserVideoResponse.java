package co.kr.climingo.domain.climbing.history.dto.response;

import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.entity.ReviewStatus;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.climbing.problem.entity.Problem;
import co.kr.climingo.domain.climbing.problemtype.entity.ProblemTypeMapping;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record UserVideoResponse(
        Long userProblemId,
        Long problemId,
        String state,
        String reviewStatus,
        String videoUrl,
        Integer level,
        List<TypeResponse> types
) {
    public static UserVideoResponse of(
            UserProblem userProblem,
            List<ProblemTypeMapping> mappings
    ) {
        if (userProblem.getStatus() != ProblemStatus.SUCCESS || userProblem.getProblem() == null) {
            return createSimpleVideoResponse(userProblem);
        }

        Problem problem = userProblem.getProblem();

        return new UserVideoResponse(
                userProblem.getId(),
                problem.getId(),
                userProblem.getStatus().name(),
                userProblem.getReviewStatus().name(),
                userProblem.getVideoUrl(),
                problem.getLevel(),
                mappings.stream()
                        .map(mapping -> TypeResponse.of(mapping.getProblemType()))
                        .toList()
        );
    }

    private static UserVideoResponse createSimpleVideoResponse(UserProblem userProblem) {
        return new UserVideoResponse(
                userProblem.getId(),
                null,
                userProblem.getStatus().name(),
                userProblem.getReviewStatus().name(),
                userProblem.getVideoUrl(),
                null,
                null
        );
    }
}