package co.kr.climingo.domain.ai.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.ai.dto.request.UserProblemResultRequest;
import co.kr.climingo.domain.ai.service.AiUserProblemResultService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ai/user-problem")
@RequiredArgsConstructor
public class AiUserProblemResultController {

    private final AiUserProblemResultService aiUserProblemResultService;

    @PostMapping("/result")
    public ResponseBody<Void> receiveUserProblemResult(
            @Valid @RequestBody UserProblemResultRequest request
    ) {
        aiUserProblemResultService.notifyResult(request);

        return ResponseBody.success(null);
    }
}