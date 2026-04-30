package co.kr.climingo.s3.config;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;

@Validated
@ConfigurationProperties(prefix = "app.images")
public record ImageProps(
        @NotNull Duration presignedPutTtl,
        @NotNull @Positive Long maxFileSize
) {
}
