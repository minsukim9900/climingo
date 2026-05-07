package co.kr.climingo.domain.climbing.history.dto.response;

import co.kr.climingo.domain.climbing.problemtype.entity.ProblemType;

public record TypeResponse(
        Long id,
        String name
) {
    public static TypeResponse of(ProblemType problemType) {
        return new TypeResponse(problemType.getId(), problemType.getName());
    }
}