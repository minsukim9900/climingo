package co.kr.climingo.domain.climbing.history.dto.response;

import co.kr.climingo.domain.climbing.problem.entity.Problem;
import co.kr.climingo.domain.climbing.problemtype.entity.ProblemTypeMapping;

import java.util.List;

public record ProblemResponse(
        Long problemId,
        List<TypeResponse> types
) {
    public static ProblemResponse of(Long problemId, List<ProblemTypeMapping> mappings) {
        return new ProblemResponse(
                problemId,
                mappings.stream()
                        .map(mapping -> TypeResponse.of(mapping.getProblemType()))
                        .toList()
        );
    }
}
