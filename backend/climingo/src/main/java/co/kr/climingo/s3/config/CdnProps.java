package co.kr.climingo.s3.config;

import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app.cdn")
public record CdnProps(@NotNull String baseUrl) {
}
