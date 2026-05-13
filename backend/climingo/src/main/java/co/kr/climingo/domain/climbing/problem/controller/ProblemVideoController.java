package co.kr.climingo.domain.climbing.problem.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.climbing.history.dto.response.FetchSimilarProblemVideosResponse;
import co.kr.climingo.domain.climbing.problem.service.SimilarProblemVideoService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/problems")
public class ProblemVideoController {

    private final SimilarProblemVideoService similarProblemVideoService;

    @GetMapping("/{problemId}/similar-videos")
    public ResponseBody<FetchSimilarProblemVideosResponse> fetchSimilarProblemVideos(
            @AuthenticationPrincipal Long userId,
            @PathVariable Long problemId
    ) {
        FetchSimilarProblemVideosResponse response =
                similarProblemVideoService.fetchSimilarProblemVideos(
                        userId,
                        problemId
                );

        return ResponseBody.success(response);
    }
}
