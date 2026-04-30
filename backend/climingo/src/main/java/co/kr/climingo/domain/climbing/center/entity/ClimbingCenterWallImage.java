package co.kr.climingo.domain.climbing.center.entity;

import co.kr.climingo.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Array;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import static jakarta.persistence.FetchType.LAZY;
import static jakarta.persistence.GenerationType.IDENTITY;
import static lombok.AccessLevel.PRIVATE;
import static lombok.AccessLevel.PROTECTED;

@Entity
@Table(name = "climbing_center_wall_image")
@Getter
@NoArgsConstructor(access = PROTECTED)
public class ClimbingCenterWallImage extends BaseEntity {

    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "climbing_center_wall_image_id")
    private Long id;

    @ManyToOne(fetch = LAZY)
    @JoinColumn(name = "climbing_center_wall_id", nullable = false)
    private ClimbingCenterWall wall;

    @Column(name = "wall_image_object_key", nullable = false)
    private String wallImageObjectKey;

    @Column(name = "wall_image_url", nullable = false, length = 500)
    private String wallImageUrl;

    @JdbcTypeCode(SqlTypes.VECTOR)
    @Array(length = 768)
    @Column(name = "image_embedding")
    private float[] imageEmbedding;

    @Column(name = "is_default", nullable = false)
    private boolean isDefault;

    @Builder(access = PRIVATE)
    private ClimbingCenterWallImage(
            ClimbingCenterWall wall,
            String wallImageObjectKey,
            String wallImageUrl,
            boolean isDefault
    ) {
        this.wall = wall;
        this.wallImageObjectKey = wallImageObjectKey;
        this.wallImageUrl = wallImageUrl;
        this.isDefault = isDefault;
    }

    public static ClimbingCenterWallImage create(
            ClimbingCenterWall wall,
            String wallImageObjectKey,
            String wallImageUrl,
            boolean isDefault
    ) {
        return ClimbingCenterWallImage.builder()
                .wall(wall)
                .wallImageObjectKey(wallImageObjectKey)
                .wallImageUrl(wallImageUrl)
                .isDefault(isDefault)
                .build();
    }

    public void updateImageEmbedding(float[] imageEmbedding) {
        this.imageEmbedding = imageEmbedding;
    }
}
