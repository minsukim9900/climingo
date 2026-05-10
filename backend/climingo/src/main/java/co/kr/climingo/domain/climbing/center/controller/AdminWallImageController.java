package co.kr.climingo.domain.climbing.center.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.climbing.center.dto.request.CompleteWallImageUploadRequest;
import co.kr.climingo.domain.climbing.center.dto.request.IssueWallImagePresignedUrlsRequest;
import co.kr.climingo.domain.climbing.center.dto.response.IssueWallImagePresignedUrlsResponse;
import co.kr.climingo.domain.climbing.center.service.AdminWallImageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/walls")
public class AdminWallImageController {

    private final AdminWallImageService adminWallImageService;

    @PostMapping("/presigned-url")
    public ResponseBody<IssueWallImagePresignedUrlsResponse> issueWallImagePresignedUrls(@Valid @RequestBody IssueWallImagePresignedUrlsRequest request) {
        IssueWallImagePresignedUrlsResponse response = adminWallImageService.createWallImagePresignedUrls(request);

        return ResponseBody.success(response);
    }

    @PostMapping("/images/complete")
    public ResponseBody<Void> completeWallImageUpload(@Valid @RequestBody CompleteWallImageUploadRequest request) {
        adminWallImageService.completeWallImageUpload(request);

        return ResponseBody.success(null);
    }
}
