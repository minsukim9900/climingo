package co.kr.climingo.domain.user.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.user.dto.request.UpdateHeightRequest;
import co.kr.climingo.domain.user.dto.request.UpdateNicknameRequest;
import co.kr.climingo.domain.user.dto.request.UpdateReachRequest;
import co.kr.climingo.domain.user.dto.request.UpdateWeightRequest;
import co.kr.climingo.domain.user.dto.response.GetUserProfileResponse;
import co.kr.climingo.domain.user.service.UserProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/users/me")
public class UserProfileController {

    private final UserProfileService userProfileService;

    @GetMapping("/")
    public ResponseBody<GetUserProfileResponse> getProfile(
            @AuthenticationPrincipal Long userId
    ){
        GetUserProfileResponse response = userProfileService.getUserProfile(userId);

        return ResponseBody.success(response);
    }

    @PatchMapping("/nickname")
    public ResponseBody<Void> updateNickname(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody UpdateNicknameRequest request) {

        userProfileService.updateNickname(userId, request);

        return ResponseBody.success(null);
    }

    @PatchMapping("/height")
    public ResponseBody<Void> updateHeight(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody UpdateHeightRequest request) {

        userProfileService.updateHeight(userId, request);

        return ResponseBody.success(null);
    }

    @PatchMapping("/weight")
    public ResponseBody<Void> updateWeight(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody UpdateWeightRequest request) {

        userProfileService.updateWeight(userId, request);

        return ResponseBody.success(null);
    }

    @PatchMapping("/reach")
    public ResponseBody<Void> updateReach(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody UpdateReachRequest request) {

        userProfileService.updateReach(userId, request);

        return ResponseBody.success(null);
    }
}
