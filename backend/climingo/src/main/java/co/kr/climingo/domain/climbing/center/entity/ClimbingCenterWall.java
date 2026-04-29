package co.kr.climingo.domain.climbing.center.entity;

import co.kr.climingo.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import static jakarta.persistence.FetchType.*;
import static jakarta.persistence.GenerationType.*;
import static lombok.AccessLevel.*;

@Entity
@Table(name = "climbing_center_wall")
@Getter
@NoArgsConstructor(access = PROTECTED)
public class ClimbingCenterWall extends BaseEntity {
    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "climbing_center_wall_id")
    private Integer id;

    @ManyToOne(fetch = LAZY)
    @JoinColumn(name = "climbing_center_id", nullable = false)
    private ClimbingCenter center;

    @Builder(access = PRIVATE)
    private ClimbingCenterWall(ClimbingCenter center) {
        this.center = center;
    }

    public static ClimbingCenterWall create(ClimbingCenter center) {
        return ClimbingCenterWall.builder()
                .center(center)
                .build();
    }
}
