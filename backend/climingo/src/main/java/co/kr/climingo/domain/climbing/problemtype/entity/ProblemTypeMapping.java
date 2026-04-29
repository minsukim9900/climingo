package co.kr.climingo.domain.climbing.problemtype.entity;

import co.kr.climingo.common.entity.BaseEntity;
import co.kr.climingo.domain.climbing.problem.entity.Problem;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import static jakarta.persistence.FetchType.LAZY;
import static jakarta.persistence.GenerationType.IDENTITY;
import static lombok.AccessLevel.PRIVATE;
import static lombok.AccessLevel.PROTECTED;

@Entity
@Table(name = "problem_type_mapping")
@Getter
@NoArgsConstructor(access = PROTECTED)
public class ProblemTypeMapping extends BaseEntity {

    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "problem_type_mapping_id")
    private Integer id;

    @ManyToOne(fetch = LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;

    @ManyToOne(fetch = LAZY)
    @JoinColumn(name = "problem_type_id", nullable = false)
    private ProblemType problemType;

    @Builder(access = PRIVATE)
    private ProblemTypeMapping(Problem problem, ProblemType problemType) {
        this.problem = problem;
        this.problemType = problemType;
    }

    public static ProblemTypeMapping create(Problem problem, ProblemType problemType) {
        return ProblemTypeMapping.builder()
                .problem(problem)
                .problemType(problemType)
                .build();
    }
}
