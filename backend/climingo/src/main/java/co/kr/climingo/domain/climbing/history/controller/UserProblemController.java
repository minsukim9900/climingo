package co.kr.climingo.domain.climbing.history.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.climbing.history.service.UserProblemService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/userProblem")
@RequiredArgsConstructor
public class UserProblemController {

    private final UserProblemService userProblemService;

    @DeleteMapping("/{userProblemId}")
    public ResponseBody<Void> deleteUserProblem(
            @AuthenticationPrincipal Long userId,
            @PathVariable Long userProblemId
    ) {
        userProblemService.deleteUserProblem(userId, userProblemId);

        return ResponseBody.success(null);
    }
}