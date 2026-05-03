package co.kr.climingo.domain.user.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.user.dto.request.CompleteBodyImageUploadRequest;
import co.kr.climingo.domain.user.dto.request.IssueBodyImagePresignedUrlRequest;
import co.kr.climingo.domain.user.dto.response.IssueBodyImagePresignedUrlResponse;
import co.kr.climingo.domain.user.service.BodyImageS3Service;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/users/me/body-image")
@RequiredArgsConstructor
public class UserBodyImageController {

    private final BodyImageS3Service bodyImageS3Service;

    @PostMapping("/presigned-url")
    public ResponseBody<IssueBodyImagePresignedUrlResponse> getPresignedUrl(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody IssueBodyImagePresignedUrlRequest request
    ) {

        IssueBodyImagePresignedUrlResponse response = bodyImageS3Service.createPresignedUrl(userId, request);

        return ResponseBody.success(response);
    }

    @PostMapping("/complete")
    public ResponseBody<Void> completeBodyImageUpload(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody CompleteBodyImageUploadRequest request
    ) {

        bodyImageS3Service.completeBodyImageUpload(userId, request);

        return ResponseBody.success(null);
    }
}