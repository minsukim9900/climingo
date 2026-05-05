package co.kr.climingo.domain.climbing.center.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.climbing.center.dto.request.IssueSearchWallImagePresignedUrlRequest;
import co.kr.climingo.domain.climbing.center.dto.response.IssueSearchWallImagePresignedUrlResponse;
import co.kr.climingo.domain.climbing.center.service.SearchWallImageS3Service;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/walls/search-image")
public class SearchWallImageController {

    private final SearchWallImageS3Service searchWallImageS3Service;

    @PostMapping("/presigned-url")
    public ResponseBody<IssueSearchWallImagePresignedUrlResponse> issueSearchWallImagePresignedUrl(
            @Valid @RequestBody IssueSearchWallImagePresignedUrlRequest request
    ) {
        IssueSearchWallImagePresignedUrlResponse response =
                searchWallImageS3Service.createPresignedUrl(request);

        return ResponseBody.success(response);
    }
}