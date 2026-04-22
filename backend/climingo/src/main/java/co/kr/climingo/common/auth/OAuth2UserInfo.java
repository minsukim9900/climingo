package co.kr.climingo.common.auth;

import java.util.Map;

public record OAuth2UserInfo(
        String providerId,
        String email,
        String name,
        String profileImageUrl
) {
    public static OAuth2UserInfo ofGoogle(Map<String, Object> attributes) {
        return new OAuth2UserInfo(
                (String) attributes.get("sub"),
                (String) attributes.get("email"),
                (String) attributes.get("name"),
                (String) attributes.get("picture")
        );
    }
}