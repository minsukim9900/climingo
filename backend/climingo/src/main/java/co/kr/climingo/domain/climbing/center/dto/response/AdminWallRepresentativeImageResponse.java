package co.kr.climingo.domain.climbing.center.dto.response;

import co.kr.climingo.domain.climbing.center.entity.ClimbingCenterWallImage;

import java.time.LocalDateTime;

public record AdminWallRepresentativeImageResponse(
        Long climbingCenterWallId,
        Long representativeImageId,
        String representativeImageUrl,
        String representativeImageObjectKey,
        LocalDateTime createdAt
) {
    public static AdminWallRepresentativeImageResponse of(ClimbingCenterWallImage wallImage) {
        return new AdminWallRepresentativeImageResponse(
                wallImage.getWall().getId(),
                wallImage.getId(),
                wallImage.getWallImageUrl(),
                wallImage.getWallImageObjectKey(),
                wallImage.getCreatedAt()
        );
    }
}