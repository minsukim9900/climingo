package co.kr.climingo.domain.climbing.history.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.climbing.history.service.UserProblemService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/userProblem")
@RequiredArgsConstructor
public class UserProblemController {

    private final UserProblemService userProblemService;

    @PostMapping("/{userProblemId}/inquiry")
    public ResponseBody<Void> createInquiry(
            @AuthenticationPrincipal Long userId,
            @PathVariable Long userProblemId
    ) {
        userProblemService.createInquiry(userId, userProblemId);

        return ResponseBody.success(null);
    }

    @PostMapping("/{userProblemId}/approve")
    public ResponseBody<Void> approveInquiry(@PathVariable Long userProblemId) {
        userProblemService.approveInquiry(userProblemId);

        return ResponseBody.success(null);
    }

    @PostMapping("/{userProblemId}/reject")
    public ResponseBody<Void> rejectInquiry(@PathVariable Long userProblemId) {
        userProblemService.rejectInquiry(userProblemId);

        return ResponseBody.success(null);
    }

    @DeleteMapping("/{userProblemId}")
    public ResponseBody<Void> deleteUserProblem(
            @AuthenticationPrincipal Long userId,
            @PathVariable Long userProblemId
    ) {
        userProblemService.deleteUserProblem(userId, userProblemId);

        return ResponseBody.success(null);
    }
}