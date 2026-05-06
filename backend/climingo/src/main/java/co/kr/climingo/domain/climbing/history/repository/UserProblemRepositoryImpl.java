package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.entity.QUserProblem;
import co.kr.climingo.domain.climbing.problemtype.entity.QProblemTypeMapping;
import co.kr.climingo.domain.user.entity.User;
import com.querydsl.core.Tuple;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;


@Repository
@RequiredArgsConstructor
public class UserProblemRepositoryImpl implements UserProblemRepositoryCustom{

    private final JPAQueryFactory queryFactory;
    private static final QUserProblem userProblem = QUserProblem.userProblem;
    private static final QProblemTypeMapping problemTypeMapping = QProblemTypeMapping.problemTypeMapping;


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


    @Override
    public List<TypeCountDto> findTypeCountsByUserAndStatusAndCompletedAtBetween(
            User user,
            ProblemStatus status,
            LocalDateTime from,
            LocalDateTime to
    ) {

        List<Tuple> tuples = queryFactory
                .select(
                        problemTypeMapping.problemType.id,
                        problemTypeMapping.problemType.name,
                        userProblem.count()
                )
                .from(userProblem)
                .join(problemTypeMapping).on(problemTypeMapping.problem.eq(userProblem.problem))
                .where(
                        userProblem.user.eq(user),
                        userProblem.status.eq(status),
                        userProblem.completedAt.goe(from),
                        userProblem.completedAt.lt(to)
                )
                .groupBy(problemTypeMapping.problemType.id, problemTypeMapping.problemType.name)
                .fetch();

        return tuples.stream()
                .map(t -> new TypeCountDto(
                        t.get(problemTypeMapping.problemType.id),
                        t.get(problemTypeMapping.problemType.name),
                        t.get(userProblem.count())
                ))
                .toList();
    }
}
