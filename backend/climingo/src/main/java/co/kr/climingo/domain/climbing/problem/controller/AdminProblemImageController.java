package co.kr.climingo.domain.climbing.problem.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.climbing.problem.dto.request.IssueProblemImagePresignedUrlsRequest;
import co.kr.climingo.domain.climbing.problem.dto.response.IssueProblemImagePresignedUrlsResponse;
import co.kr.climingo.domain.climbing.problem.service.AdminProblemImageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/walls/problems")
public class AdminProblemImageController {

    private final AdminProblemImageService adminProblemImageService;

    @PostMapping("/presigned-url")
    public ResponseBody<IssueProblemImagePresignedUrlsResponse> issueProblemImagePresignedUrls(
            @Valid @RequestBody IssueProblemImagePresignedUrlsRequest request
    ) {
        IssueProblemImagePresignedUrlsResponse response =
                adminProblemImageService.createProblemImagePresignedUrls(request);

        return ResponseBody.success(response);
    }
}