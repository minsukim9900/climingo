package co.kr.climingo.domain.user.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.user.dto.request.RegisterUserDeviceRequest;
import co.kr.climingo.domain.user.service.UserDeviceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users/me/devices")
@RequiredArgsConstructor
public class UserDeviceController {

    private final UserDeviceService userDeviceService;

    @PostMapping
    public ResponseBody<Void> registerDevice(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody RegisterUserDeviceRequest request
    ) {
        userDeviceService.registerDevice(userId, request);

        return ResponseBody.success(null);
    }
}