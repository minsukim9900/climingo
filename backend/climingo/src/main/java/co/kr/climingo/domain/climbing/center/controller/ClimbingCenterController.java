package co.kr.climingo.domain.climbing.center.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.climbing.center.dto.response.ClimbingCenterResponse;
import co.kr.climingo.domain.climbing.center.service.ClimbingCenterService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/climbing-center")
public class ClimbingCenterController {

    private final ClimbingCenterService climbingCenterService;

    @GetMapping
    public ResponseBody<List<ClimbingCenterResponse>> getClimbingCenters() {
        List<ClimbingCenterResponse> response = climbingCenterService.getClimbingCenters();

        return ResponseBody.success(response);
    }
}