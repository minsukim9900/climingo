package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.QUserProblemTypeCount;
import co.kr.climingo.domain.user.entity.User;
import com.querydsl.core.Tuple;
import com.querydsl.core.types.dsl.Expressions;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@RequiredArgsConstructor
public class UserProblemTypeCountRepositoryImpl implements UserProblemTypeCountRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    private static final QUserProblemTypeCount typeCount = QUserProblemTypeCount.userProblemTypeCount;

    @Override
    public List<TypeCountDto> findTypeCountSumByUserAndSolvedDateBefore(User user, LocalDate cutoffDate) {

        List<Tuple> tuples = queryFactory
                .select(
                        typeCount.problemType.id,
                        typeCount.problemType.name,
                        Expressions.numberTemplate(Long.class, "sum({0})", typeCount.solvedCount)
                )
                .from(typeCount)
                .where(
                        typeCount.user.eq(user),
                        typeCount.solvedDate.lt(cutoffDate)
                )
                .groupBy(typeCount.problemType.id, typeCount.problemType.name)
                .fetch();

        return tuples.stream()
                .map(t -> new TypeCountDto(
                        t.get(typeCount.problemType.id),
                        t.get(typeCount.problemType.name),
                        t.get(2, Long.class)
                ))
                .toList();
    }
}
