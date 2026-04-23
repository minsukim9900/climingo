package co.kr.climingo.auth;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class OAuth2UserInfoTest {

    @Test
    @DisplayName("ofGoogle - Google attributes 정상 파싱")
    void ofGoogle_parsesAttributesCorrectly() {
        Map<String, Object> attributes = Map.of(
                "sub", "google-id-123",
                "email", "test@gmail.com",
                "name", "홍길동",
                "picture", "https://profile.image/url"
        );

        OAuth2UserInfo info = OAuth2UserInfo.ofGoogle(attributes);

        assertThat(info.providerId()).isEqualTo("google-id-123");
        assertThat(info.email()).isEqualTo("test@gmail.com");
        assertThat(info.name()).isEqualTo("홍길동");
        assertThat(info.profileImageUrl()).isEqualTo("https://profile.image/url");
    }

    @Test
    @DisplayName("ofGoogle - picture 없으면 profileImageUrl null")
    void ofGoogle_missingPicture_nullProfileImageUrl() {
        Map<String, Object> attributes = Map.of(
                "sub", "google-id-456",
                "email", "test@gmail.com",
                "name", "홍길동"
        );

        OAuth2UserInfo info = OAuth2UserInfo.ofGoogle(attributes);

        assertThat(info.profileImageUrl()).isNull();
    }

    @Test
    @DisplayName("record equals - 동일 값이면 같음")
    void equals_sameValues_areEqual() {
        OAuth2UserInfo a = new OAuth2UserInfo("id", "email", "name", "url");
        OAuth2UserInfo b = new OAuth2UserInfo("id", "email", "name", "url");

        assertThat(a).isEqualTo(b);
    }
}