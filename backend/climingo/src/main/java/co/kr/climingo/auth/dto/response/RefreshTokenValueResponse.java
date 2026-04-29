package co.kr.climingo.auth.dto.response;

import co.kr.climingo.domain.user.entity.Role;
import lombok.Builder;

@Builder
public record RefreshTokenValueResponse(
        Long userId,
        String userKey,
        Role role
) {
}