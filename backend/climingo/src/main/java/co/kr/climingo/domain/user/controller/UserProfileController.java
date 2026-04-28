package co.kr.climingo.domain.user.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.user.dto.request.UpdateHeightRequest;
import co.kr.climingo.domain.user.dto.request.UpdateNicknameRequest;
import co.kr.climingo.domain.user.dto.request.UpdateReachRequest;
import co.kr.climingo.domain.user.dto.request.UpdateWeightRequest;
import co.kr.climingo.domain.user.service.UserProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/users/me")
public class UserProfileController {

    private final UserProfileService userProfileService;

    @PatchMapping("/nickname")
    public ResponseEntity<ResponseBody<Void>> updateNickname(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody UpdateNicknameRequest request) {

        userProfileService.updateNickname(userId, request);

        return ResponseEntity.ok(ResponseBody.success(null));
    }

    @PatchMapping("/height")
    public ResponseEntity<ResponseBody<Void>> updateHeight(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody UpdateHeightRequest request) {

        userProfileService.updateHeight(userId, request);

        return ResponseEntity.ok(ResponseBody.success(null));
    }

    @PatchMapping("/weight")
    public ResponseEntity<ResponseBody<Void>> updateWeight(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody UpdateWeightRequest request) {

        userProfileService.updateWeight(userId, request);

        return ResponseEntity.ok(ResponseBody.success(null));
    }

    @PatchMapping("/reach")
    public ResponseEntity<ResponseBody<Void>> updateReach(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody UpdateReachRequest request) {

        userProfileService.updateReach(userId, request);

        return ResponseEntity.ok(ResponseBody.success(null));
    }
}
