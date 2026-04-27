package co.kr.climingo.integration;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.AssertionsForClassTypes.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class ApplicationTestPropertiesTest {

    @Value("${spring.application.name}")
    private String applicationName;

    @Value("${jwt.key}")
    private String jwtKey;

    @Value("${app.aws.bucket}")
    private String bucket;

    @Value("${spring.security.oauth2.client.registration.google.client-id}")
    private String googleClientId;

    @Test
    @DisplayName("application-test.yml 설정값을 정상적으로 불러온다")
    void loadApplicationTestProperties() {
        assertThat(applicationName).isEqualTo("climingo-test");
        assertThat(jwtKey).isEqualTo("test-jwt-secret-key-for-test-only-1234567890");
        assertThat(bucket).isEqualTo("test-bucket");
        assertThat(googleClientId).isEqualTo("test-google-client-id");
    }
}
