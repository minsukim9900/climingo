package co.kr.climingo.domain.climbing.center.repository;

import co.kr.climingo.domain.climbing.center.entity.ClimbingCenter;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ClimbingCenterRepository extends JpaRepository<ClimbingCenter, Long> {
    List<ClimbingCenter> findAllByOrderByIdAsc();
}
