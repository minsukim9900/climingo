package co.kr.climingo.domain.climbing.history.dto;

public record SimilarProblemVideoDto(
        Long userProblemId,
        String nickname,
        String videoUrl
) {
}
