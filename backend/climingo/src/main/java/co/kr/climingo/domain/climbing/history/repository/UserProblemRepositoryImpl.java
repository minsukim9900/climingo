package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.dto.SimilarProblemVideoDto;
import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.entity.QUserProblem;
import co.kr.climingo.domain.climbing.problemtype.entity.QProblemTypeMapping;
import co.kr.climingo.domain.user.entity.User;
import com.querydsl.core.Tuple;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.core.types.dsl.NumberExpression;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

import static co.kr.climingo.common.querydsl.QueryDslVectorExpressions.cosineDistance;
import static co.kr.climingo.domain.user.entity.QUser.user;

@Repository
@RequiredArgsConstructor
public class UserProblemRepositoryImpl implements UserProblemRepositoryCustom {

    private static final int BODY_RANGE = 5;

    private final JPAQueryFactory queryFactory;

    private static final QUserProblem userProblem = QUserProblem.userProblem;
    private static final QProblemTypeMapping problemTypeMapping = QProblemTypeMapping.problemTypeMapping;

    @Override
    public List<TypeCountDto> findTypeCountsByUserAndStatusAndCompletedDate(
            User user,
            ProblemStatus status,
            LocalDate completedDate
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
                        userProblem.completedDate.eq(completedDate),
                        userProblem.problem.isNotNull(),
                        userProblem.deletedAt.isNull()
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

    @Override
    public List<TypeCountDto> findTypeCountsByUserAndStatus(
            User user,
            ProblemStatus status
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
                        userProblem.problem.isNotNull(),
                        userProblem.deletedAt.isNull()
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

    @Override
    public List<SimilarProblemVideoDto> findSimilarProblemVideos(
            Long userId,
            Long problemId,
            float[] bodyEmbedding,
            Integer height,
            Integer reach,
            int limit
    ) {
        NumberExpression<Double> bodySimilarityDistance =
                cosineDistance(user.bodyEmbedding, bodyEmbedding);

        List<Tuple> tuples = queryFactory
                .select(
                        userProblem.id,
                        user.nickname,
                        userProblem.videoUrl
                )
                .from(userProblem)
                .join(userProblem.user, user)
                .where(
                        userProblem.problem.id.eq(problemId),
                        userProblem.status.eq(ProblemStatus.SUCCESS),
                        userProblem.videoUrl.isNotNull(),
                        userProblem.deletedAt.isNull(),
                        user.bodyEmbedding.isNotNull(),
                        user.id.ne(userId),
                        heightBetween(height),
                        reachBetween(reach)
                )
                .orderBy(bodySimilarityDistance.asc())
                .limit(limit)
                .fetch();

        return tuples.stream()
                .map(tuple -> new SimilarProblemVideoDto(
                        tuple.get(userProblem.id),
                        tuple.get(user.nickname),
                        tuple.get(userProblem.videoUrl)
                ))
                .toList();
    }

    private BooleanExpression heightBetween(Integer height) {
        if (height == null) {
            return null;
        }

        return user.height.between(height - BODY_RANGE, height + BODY_RANGE);
    }

    private BooleanExpression reachBetween(Integer reach) {
        if (reach == null) {
            return null;
        }

        return user.reach.between(reach - BODY_RANGE, reach + BODY_RANGE);
    }
}