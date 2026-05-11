package co.kr.climingo.domain.climbing.center.dto.response;

import co.kr.climingo.domain.climbing.center.entity.ClimbingCenter;

public record ClimbingCenterResponse(
        Long climbingCenterId,
        String name
) {
    public static ClimbingCenterResponse of(ClimbingCenter climbingCenter) {
        return new ClimbingCenterResponse(
                climbingCenter.getId(),
                climbingCenter.getName()
        );
    }
}
