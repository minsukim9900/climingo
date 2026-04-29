package co.kr.climingo.domain.climbing.history.entity;

import co.kr.climingo.common.entity.BaseEntity;
import co.kr.climingo.domain.climbing.problemtype.entity.ProblemType;
import co.kr.climingo.domain.user.entity.User;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

import static jakarta.persistence.FetchType.LAZY;
import static jakarta.persistence.GenerationType.IDENTITY;
import static lombok.AccessLevel.PRIVATE;
import static lombok.AccessLevel.PROTECTED;

@Entity
@Table(name = "user_problem_type_count")
@Getter
@NoArgsConstructor(access = PROTECTED)
public class UserProblemTypeCount extends BaseEntity {

    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "user_problem_type_count_id")
    private Integer id;

    @ManyToOne(fetch = LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = LAZY)
    @JoinColumn(name = "problem_type_id", nullable = false)
    private ProblemType problemType;

    @Column(name = "solved_date", nullable = false)
    private LocalDate solvedDate;

    @Column(name = "solved_count", nullable = false)
    private Integer solvedCount;

    @Builder(access = PRIVATE)
    private UserProblemTypeCount(
            User user,
            ProblemType problemType,
            LocalDate solvedDate,
            Integer solvedCount
    ) {
        this.user = user;
        this.problemType = problemType;
        this.solvedDate = solvedDate;
        this.solvedCount = solvedCount;
    }

    public static UserProblemTypeCount of(
            User user,
            ProblemType problemType,
            LocalDate solvedDate,
            Integer solvedCount
    ) {
        return UserProblemTypeCount.builder()
                .user(user)
                .problemType(problemType)
                .solvedDate(solvedDate)
                .solvedCount(solvedCount)
                .build();
    }
}
