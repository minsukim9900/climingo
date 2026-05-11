package co.kr.climingo.domain.climbing.center.service;

import co.kr.climingo.domain.climbing.center.dto.response.ClimbingCenterResponse;
import co.kr.climingo.domain.climbing.center.repository.ClimbingCenterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class ClimbingCenterService {

    private final ClimbingCenterRepository climbingCenterRepository;

    public List<ClimbingCenterResponse> getClimbingCenters() {
        return climbingCenterRepository.findAllByOrderByIdAsc()
                .stream()
                .map(ClimbingCenterResponse::of)
                .toList();
    }
}
