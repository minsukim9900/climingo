package co.kr.climingo.domain.climbing.center.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.climbing.center.dto.response.AdminWallRepresentativeImageResponse;
import co.kr.climingo.domain.climbing.center.dto.response.FetchAdminClimbingCenterWallsResponse;
import co.kr.climingo.domain.climbing.center.entity.ClimbingCenter;
import co.kr.climingo.domain.climbing.center.repository.ClimbingCenterRepository;
import co.kr.climingo.domain.climbing.center.repository.ClimbingCenterWallImageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminClimbingCenterWallService {

    private final ClimbingCenterRepository climbingCenterRepository;
    private final ClimbingCenterWallImageRepository climbingCenterWallImageRepository;

    public FetchAdminClimbingCenterWallsResponse fetchRepresentativeWallImages(Long climbingCenterId) {
        ClimbingCenter climbingCenter = climbingCenterRepository.findById(climbingCenterId)
                .orElseThrow(() -> new GlobalException(ErrorCode.CLIMBING_CENTER_NOT_FOUND));

        List<AdminWallRepresentativeImageResponse> walls =
                climbingCenterWallImageRepository.findRepresentativeWallImagesByCenterId(climbingCenterId)
                        .stream()
                        .map(AdminWallRepresentativeImageResponse::of)
                        .toList();

        return FetchAdminClimbingCenterWallsResponse.of(climbingCenter, walls);
    }
}