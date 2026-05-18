package co.kr.climingo.domain.climbing.center.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.climbing.center.dto.response.FetchAdminClimbingCenterWallsResponse;
import co.kr.climingo.domain.climbing.center.service.AdminClimbingCenterWallService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/climbing")
public class AdminClimbingCenterWallController {

    private final AdminClimbingCenterWallService adminClimbingCenterWallService;

    @GetMapping("/{climbingCenterId}/walls")
    public ResponseBody<FetchAdminClimbingCenterWallsResponse> fetchRepresentativeWallImages(
            @PathVariable Long climbingCenterId
    ) {
        FetchAdminClimbingCenterWallsResponse response =
                adminClimbingCenterWallService.fetchRepresentativeWallImages(climbingCenterId);

        return ResponseBody.success(response);
    }
}