package co.kr.climingo.domain.climbing.history.dto.response;

import co.kr.climingo.domain.climbing.problem.entity.Problem;
import co.kr.climingo.domain.climbing.problemtype.entity.ProblemTypeMapping;

import java.util.List;

public record ProblemResponse(
        Long problemId,
        Integer level,
        List<TypeResponse> types
) {
    public static ProblemResponse of(Problem problem, List<ProblemTypeMapping> mappings) {
        return new ProblemResponse(
                problem.getId(),
                problem.getLevel(),
                mappings.stream()
                        .map(mapping -> TypeResponse.of(mapping.getProblemType()))
                        .toList()
        );
    }
}
