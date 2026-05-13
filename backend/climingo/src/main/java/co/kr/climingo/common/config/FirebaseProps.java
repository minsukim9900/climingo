package co.kr.climingo.common.config;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app.firebase")
public record FirebaseProps(
        @NotBlank
        String serviceAccountBase64
) {
}