package co.kr.climingo.domain.climbing.center.dto.response;

import co.kr.climingo.domain.climbing.center.entity.ClimbingCenter;

import java.util.List;

public record FetchAdminClimbingCenterWallsResponse(
        Long climbingCenterId,
        String climbingCenterName,
        List<AdminWallRepresentativeImageResponse> walls
) {
    public static FetchAdminClimbingCenterWallsResponse of(
            ClimbingCenter climbingCenter,
            List<AdminWallRepresentativeImageResponse> walls
    ) {
        return new FetchAdminClimbingCenterWallsResponse(
                climbingCenter.getId(),
                climbingCenter.getName(),
                walls
        );
    }
}