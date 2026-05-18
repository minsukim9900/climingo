package co.kr.climingo.domain.climbing.problem.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.climbing.problem.dto.request.CompleteAiProblemVideoUploadRequest;
import co.kr.climingo.domain.climbing.problem.dto.request.IssueAiProblemVideoPresignedUrlRequest;
import co.kr.climingo.domain.climbing.problem.dto.response.AiProblemVideoListResponse;
import co.kr.climingo.domain.climbing.problem.dto.response.AiProblemVideoResponse;
import co.kr.climingo.domain.climbing.problem.dto.response.IssueAiProblemVideoPresignedUrlResponse;
import co.kr.climingo.domain.climbing.problem.service.AdminAiProblemVideoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/problems/ai-videos")
public class AdminAiProblemVideoController {

    private final AdminAiProblemVideoService adminAiProblemVideoService;

    @GetMapping
    public ResponseBody<AiProblemVideoListResponse> fetchAiProblemVideos(
            @RequestParam Long problemId
    ) {
        AiProblemVideoListResponse response =
                adminAiProblemVideoService.fetchAiProblemVideos(problemId);

        return ResponseBody.success(response);
    }

    @PostMapping("/presigned-url")
    public ResponseBody<IssueAiProblemVideoPresignedUrlResponse> issueAiProblemVideoPresignedUrl(
            @Valid @RequestBody IssueAiProblemVideoPresignedUrlRequest request
    ) {
        IssueAiProblemVideoPresignedUrlResponse response =
                adminAiProblemVideoService.issueAiProblemVideoPresignedUrl(request);

        return ResponseBody.success(response);
    }

    @PostMapping("/complete")
    public ResponseBody<AiProblemVideoResponse> completeAiProblemVideoUpload(
            @Valid @RequestBody CompleteAiProblemVideoUploadRequest request
    ) {
        AiProblemVideoResponse response =
                adminAiProblemVideoService.completeAiProblemVideoUpload(request);

        return ResponseBody.success(response);
    }

    @DeleteMapping("/{aiProblemVideoId}")
    public ResponseBody<Void> deleteAiProblemVideo(
            @PathVariable Long aiProblemVideoId
    ) {
        adminAiProblemVideoService.deleteAiProblemVideo(aiProblemVideoId);

        return ResponseBody.success(null);
    }
}