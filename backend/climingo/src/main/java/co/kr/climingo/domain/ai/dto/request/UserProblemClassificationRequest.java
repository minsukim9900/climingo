package co.kr.climingo.domain.ai.dto.request;

public record UserProblemClassificationRequest(
        Long userProblemId,
        String objectKey
) {
    public static UserProblemClassificationRequest of(
            Long userProblemId,
            String objectKey
    ) {
        return new UserProblemClassificationRequest(userProblemId, objectKey);
    }
}