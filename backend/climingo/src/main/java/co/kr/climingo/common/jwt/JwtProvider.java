package co.kr.climingo.common.jwt;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Date;

@Component
public class JwtProvider {

    private final SecretKey secretKey;
    private final long accessTokenTtl;
    private final long refreshTokenTtl;

    public JwtProvider(
            @Value("${jwt.key}") String key,
            @Value("${jwt.access-token-ttl}") Duration accessTokenTtl,
            @Value("${jwt.refresh-token-ttl}") Duration refreshTokenTtl
    ) {
        this.secretKey = Keys.hmacShaKeyFor(key.getBytes(StandardCharsets.UTF_8));
        this.accessTokenTtl = accessTokenTtl.toMillis();
        this.refreshTokenTtl = refreshTokenTtl.toMillis();
    }

    public String generateAccessToken(Long userId) {
        return generateToken(userId, accessTokenTtl);
    }

    public String generateRefreshToken(Long userId) {
        return generateToken(userId, refreshTokenTtl);
    }

    private String generateToken(Long userId, long ttl) {
        Date now = new Date();
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .issuedAt(now)
                .expiration(new Date(now.getTime() + ttl))
                .signWith(secretKey)
                .compact();
    }

    public Long getUserId(String token) {
        return Long.parseLong(getClaims(token).getSubject());
    }

    public boolean validate(String token) {
        try {
            getClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    private Claims getClaims(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}