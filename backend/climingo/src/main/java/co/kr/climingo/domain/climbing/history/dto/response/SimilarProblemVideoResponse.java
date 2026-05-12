package co.kr.climingo.domain.climbing.history.dto.response;

public record SimilarProblemVideoResponse(
        Long userProblemId,
        String nickname,
        String videoUrl
) {
    public static SimilarProblemVideoResponse of(
            Long userProblemId,
            String nickname,
            String videoUrl
    ) {
        return new SimilarProblemVideoResponse(
                userProblemId,
                nickname,
                videoUrl
        );
    }
}
