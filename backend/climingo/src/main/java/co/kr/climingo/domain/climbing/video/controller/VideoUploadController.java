package co.kr.climingo.domain.climbing.video.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.climbing.video.dto.request.CompleteVideoMultipartUploadRequest;
import co.kr.climingo.domain.climbing.video.dto.request.IssueVideoMultipartUploadRequest;
import co.kr.climingo.domain.climbing.video.dto.response.IssueVideoMultipartUploadResponse;
import co.kr.climingo.domain.climbing.video.service.VideoUploadService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/videos")
@RequiredArgsConstructor
public class VideoUploadController {

    private final VideoUploadService videoUploadService;

    @PostMapping("/presigned-url")
    public ResponseBody<IssueVideoMultipartUploadResponse> issueMultipartUploadUrls(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody IssueVideoMultipartUploadRequest request
    ) {

        IssueVideoMultipartUploadResponse response =
                videoUploadService.issueMultipartUploadUrls(userId, request);

        return ResponseBody.success(response);
    }

    @PostMapping("/uploads/complete")
    public ResponseBody<Void> completeMultipartUpload(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody CompleteVideoMultipartUploadRequest request
    ) {

        videoUploadService.completeMultipartUpload(userId, request);

        return ResponseBody.success(null);
    }
}