package co.kr.climingo.domain.user.dto.response;

import co.kr.climingo.domain.user.entity.Gender;
import co.kr.climingo.domain.user.entity.User;

public record GetUserProfileResponse(
        String nickname,
        String email,
        String profileImageUrl,
        Gender gender,
        Integer height,
        Integer weight,
        Integer reach

) {
    public static GetUserProfileResponse of(User user) {
        return new GetUserProfileResponse(
                user.getNickname(),
                user.getEmail(),
                user.getProfileImageUrl(),
                user.getGender(),
                user.getHeight(),
                user.getWeight(),
                user.getReach()
        );
    }
}
