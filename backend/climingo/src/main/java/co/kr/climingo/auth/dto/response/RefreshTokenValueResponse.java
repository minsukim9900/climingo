package co.kr.climingo.auth.dto.response;

import co.kr.climingo.domain.user.entity.User;
import lombok.Builder;

@Builder
public record RefreshTokenValueResponse(
        Long userId,
        String userKey,
        User.Role role
) {
}