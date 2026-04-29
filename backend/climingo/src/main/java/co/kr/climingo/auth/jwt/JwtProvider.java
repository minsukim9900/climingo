package co.kr.climingo.auth.jwt;

import co.kr.climingo.domain.user.entity.Role;
import co.kr.climingo.domain.user.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Date;

@Component
public class JwtProvider {

    private Duration accessTokenTtl;
    private String key;
    private SecretKey secretKey;

    public JwtProvider(
            @Value("${jwt.key}") String key,
            @Value("${jwt.access-token-ttl}") Duration accessTokenTtl
    ) {
        this.key = key;
        this.accessTokenTtl = accessTokenTtl;
        this.secretKey = Keys.hmacShaKeyFor(key.getBytes(StandardCharsets.UTF_8));
    }

    public String generateAccessToken(Long userId, Role role) {
        Date issuedDate = new Date();
        Date expiryDate = new Date(issuedDate.getTime() + accessTokenTtl.toMillis());

        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("role", role.name())
                .issuedAt(issuedDate)
                .expiration(expiryDate)
                .signWith(secretKey, Jwts.SIG.HS256)
                .compact();
    }

    public boolean validateAccessToken(String token) {
        if (!StringUtils.hasText(token)) {
            return false;
        }

        try {
            parseToken(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public Role getRoleFromToken(String token) {
        Claims claims = parseToken(token);
        return Role.valueOf(claims.get("role", String.class));
    }


    public Long getUserIdFromToken(String token) {
        Claims claims = parseToken(token);
        return Long.parseLong(claims.getSubject());
    }

    public String getUserKeyFromToken(String token) {
        Claims claims = parseToken(token);
        return claims.get("userKey", String.class);
    }

    public Claims parseToken(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}