package co.kr.climingo.domain.user.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterUserDeviceRequest(

        @NotBlank(message = "FCM 토큰은 필수입니다.")
        @Size(max = 500, message = "FCM 토큰은 최대 500자까지 입력할 수 있습니다.")
        String fcmToken
) {
}