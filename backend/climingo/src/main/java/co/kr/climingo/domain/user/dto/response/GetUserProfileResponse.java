package co.kr.climingo.domain.user.dto.response;

import co.kr.climingo.domain.user.entity.Gender;
import co.kr.climingo.domain.user.entity.User;

import java.time.LocalDateTime;

public record GetUserProfileResponse(
        String nickname,
        String email,
        String profileImageUrl,
        Gender gender,
        Integer height,
        Integer weight,
        Integer reach,
        float[] bodyEmbedding,
        LocalDateTime updatedAt
) {
    public static GetUserProfileResponse of(User user) {
        return new GetUserProfileResponse(
                user.getNickname(),
                user.getEmail(),
                user.getProfileImageUrl(),
                user.getGender(),
                user.getHeight(),
                user.getWeight(),
                user.getReach(),
                user.getBodyEmbedding(),
                user.getUpdatedAt()
        );
    }
}