package co.kr.climingo.domain.climbing.center.entity;

import co.kr.climingo.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import static jakarta.persistence.GenerationType.*;
import static lombok.AccessLevel.*;

@Entity
@Table(name = "climbing_center")
@Getter
@NoArgsConstructor(access = PROTECTED)
public class ClimbingCenter extends BaseEntity {

    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "climbing_center_id")
    private Integer id;

    @Column(name = "name", length = 30, nullable = false)
    private String name;

    @Builder(access = PRIVATE)
    private ClimbingCenter(String name) {
        this.name = name;
    }

    public static ClimbingCenter create(String name) {
        return ClimbingCenter.builder()
                .name(name)
                .build();
    }
}
