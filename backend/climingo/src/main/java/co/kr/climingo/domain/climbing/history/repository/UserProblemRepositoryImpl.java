package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

import static co.kr.climingo.domain.climbing.history.entity.QUserProblem.userProblem;

@Repository
@RequiredArgsConstructor
public class UserProblemRepositoryImpl implements UserProblemRepositoryCustom{

    private final JPAQueryFactory queryFactory;

    public List<UserProblem> findByUserIdAndStatusAndCompletedAtBetween(
            Long userId,
            ProblemStatus status,
            LocalDateTime startDate,
            LocalDateTime endDate
    ) {
        return queryFactory
                .selectFrom(userProblem)
                .where(
                        userProblem.user.id.eq(userId),
                        userProblem.status.eq(status),
                        userProblem.completedAt.goe(startDate),
                        userProblem.completedAt.lt(endDate)
                )
                .fetch();
    }
}