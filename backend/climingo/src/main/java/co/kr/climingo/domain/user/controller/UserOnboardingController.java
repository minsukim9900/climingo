package co.kr.climingo.domain.user.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.user.dto.request.RegisterNicknameRequest;
import co.kr.climingo.domain.user.dto.request.SurveyRequest;
import co.kr.climingo.domain.user.service.UserOnboardingService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/onboarding")
public class UserOnboardingController {

    private final UserOnboardingService userOnboardingService;

    @PostMapping("/nickname")
    public ResponseBody<Void> registerNickname(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody RegisterNicknameRequest request) {

        userOnboardingService.registerNickname(userId, request);

        return ResponseBody.success(null);
    }

    @PostMapping("/survey")
    public ResponseBody<Void> registerSurvey(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody SurveyRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        userOnboardingService.registerSurvey(userId, request, httpRequest, httpResponse);

        return ResponseBody.success(null);
    }
}
