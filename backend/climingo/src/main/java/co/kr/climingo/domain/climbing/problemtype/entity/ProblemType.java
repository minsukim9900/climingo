package co.kr.climingo.domain.climbing.problemtype.entity;

import co.kr.climingo.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import static jakarta.persistence.GenerationType.IDENTITY;
import static lombok.AccessLevel.PRIVATE;
import static lombok.AccessLevel.PROTECTED;

@Entity
@Table(name = "problem_type")
@Getter
@NoArgsConstructor(access = PROTECTED)
public class ProblemType extends BaseEntity {

    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "problem_type_id")
    private Integer id;

    @Column(name = "name", nullable = false, length = 10)
    private String name;

    @Builder(access = PRIVATE)
    private ProblemType(String name) {
        this.name = name;
    }

    public static ProblemType create(String name) {
        return ProblemType.builder()
                .name(name)
                .build();
    }
}
