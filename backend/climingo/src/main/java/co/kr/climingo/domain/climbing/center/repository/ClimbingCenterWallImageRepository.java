package co.kr.climingo.domain.climbing.center.repository;

import co.kr.climingo.domain.climbing.center.entity.ClimbingCenterWallImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ClimbingCenterWallImageRepository extends JpaRepository<ClimbingCenterWallImage, Long> {

    Optional<ClimbingCenterWallImage> findByWall_IdAndIsDefaultTrue(Long wallId);

    List<ClimbingCenterWallImage> findAllByWall_Center_IdAndIsDefaultTrueOrderByWall_IdAsc(Long climbingCenterId);

    default List<ClimbingCenterWallImage> findRepresentativeWallImagesByCenterId(Long climbingCenterId) {
        return findAllByWall_Center_IdAndIsDefaultTrueOrderByWall_IdAsc(climbingCenterId);
    }
}