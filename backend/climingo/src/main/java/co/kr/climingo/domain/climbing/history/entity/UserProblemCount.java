package co.kr.climingo.domain.climbing.history.entity;

import co.kr.climingo.common.entity.BaseEntity;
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
@Table(name = "user_problem_count")
@Getter
@NoArgsConstructor(access = PROTECTED)
public class UserProblemCount extends BaseEntity {

    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "user_problem_count_id")
    private Long id;

    @ManyToOne(fetch = LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "solved_date", nullable = false)
    private LocalDate solvedDate;

    @Column(name = "solved_count", nullable = false)
    private Integer solvedCount;

    @Builder(access = PRIVATE)
    private UserProblemCount(
            User user,
            LocalDate solvedDate,
            Integer solvedCount
    ) {
        this.user = user;
        this.solvedDate = solvedDate;
        this.solvedCount = solvedCount;
    }

    public static UserProblemCount of(
            User user,
            LocalDate solvedDate,
            Integer solvedCount
    ) {
        return UserProblemCount.builder()
                .user(user)
                .solvedDate(solvedDate)
                .solvedCount(solvedCount)
                .build();
    }
}
