package co.kr.climingo.domain.climbing.problem.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.climbing.problem.dto.request.CreateAiProblemVideoRequest;
import co.kr.climingo.domain.climbing.problem.dto.response.AiProblemVideoResponse;
import co.kr.climingo.domain.climbing.problem.service.AdminAiProblemVideoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/problems/ai-videos")
public class AdminAiProblemVideoController {

    private final AdminAiProblemVideoService adminAiProblemVideoService;

    @PostMapping
    public ResponseBody<AiProblemVideoResponse> createAiProblemVideo(
            @Valid @RequestBody CreateAiProblemVideoRequest request
    ) {
        AiProblemVideoResponse response =
                adminAiProblemVideoService.createAiProblemVideo(request);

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