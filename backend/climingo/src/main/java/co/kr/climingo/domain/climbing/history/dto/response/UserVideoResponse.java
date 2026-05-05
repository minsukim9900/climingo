package co.kr.climingo.domain.climbing.history.dto.response;

import co.kr.climingo.domain.climbing.history.entity.UserProblem;

public record UserVideoResponse(
        Long problemId,
        String videoUrl
) {
    public static UserVideoResponse of(UserProblem userProblem) {
        return new UserVideoResponse(userProblem.getProblem().getId(), userProblem.getVideoUrl());
    }
}
