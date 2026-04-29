package co.kr.climingo.domain.climbing.problem.entity;

import co.kr.climingo.common.entity.BaseEntity;
import co.kr.climingo.domain.climbing.center.entity.ClimbingCenterWall;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import static jakarta.persistence.FetchType.LAZY;
import static jakarta.persistence.GenerationType.IDENTITY;
import static lombok.AccessLevel.PRIVATE;
import static lombok.AccessLevel.PROTECTED;

@Entity
@Table(name = "problem")
@Getter
@NoArgsConstructor(access = PROTECTED)
public class Problem extends BaseEntity {

    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "problem_id")
    private Integer id;

    @ManyToOne(fetch = LAZY)
    @JoinColumn(name = "climbing_center_wall_id", nullable = false)
    private ClimbingCenterWall wall;

    @Column(name = "top_x", nullable = false)
    private Integer topX;

    @Column(name = "top_y", nullable = false)
    private Integer topY;

    @Column(name = "level", nullable = false)
    private Integer level;

    @Builder(access = PRIVATE)
    private Problem(ClimbingCenterWall wall, Integer topX, Integer topY, Integer level) {
        this.wall = wall;
        this.topX = topX;
        this.topY = topY;
        this.level = level;
    }

    public static Problem create(ClimbingCenterWall wall, Integer topX, Integer topY, Integer level) {

        return Problem.builder()
                .wall(wall)
                .topX(topX)
                .topY(topY)
                .level(level)
                .build();
    }
}