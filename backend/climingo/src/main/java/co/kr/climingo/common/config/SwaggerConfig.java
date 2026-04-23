package co.kr.climingo.common.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@RequiredArgsConstructor
public class SwaggerConfig {

    @Value("${app.base-url}")
    private String baseUrl;

    @Bean
    public OpenAPI openAPI() {

        return new OpenAPI()
                .info(new Info()
                        .title("Climing API")
                        .version("v1")
                        .description("## 인증 방법\n" +
                                "1. [구글 로그인](" + baseUrl + "/oauth2/authorization/google) 클릭\n" +
                                "2. 로그인 완료 후 쿠키에 ACCESS_TOKEN, REFRESH_TOKEN 자동 발급\n" +
                                "3. 이후 API 호출 시 쿠키 자동 포함"))
                .components(new Components()
                        .addSecuritySchemes("accessToken",
                                new SecurityScheme()
                                        .type(SecurityScheme.Type.APIKEY)
                                        .in(SecurityScheme.In.COOKIE)
                                        .name("ACCESS_TOKEN")
                        )
                        .addSecuritySchemes("refreshToken",
                                new SecurityScheme()
                                        .type(SecurityScheme.Type.APIKEY)
                                        .in(SecurityScheme.In.COOKIE)
                                        .name("REFRESH_TOKEN")
                        )
                )

                .addSecurityItem(new SecurityRequirement().addList("accessToken"));
    }
}
