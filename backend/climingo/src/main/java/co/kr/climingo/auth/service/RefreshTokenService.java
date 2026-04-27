package co.kr.climingo.auth.service;

import co.kr.climingo.auth.util.RefreshTokenUtil;
import co.kr.climingo.common.util.HashUtil;
import co.kr.climingo.domain.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {
    private final RefreshTokenUtil refreshTokenUtil;

    public String issue(User user) {
        String token = UUID.randomUUID().toString();
        String refreshToken = HashUtil.sha256(token);

        refreshTokenUtil.save(
                user.getId(),
                user.getRole(),
                refreshToken
        );

        return token;
    }
}
