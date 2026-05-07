package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.entity.QUserProblemCount;
import co.kr.climingo.domain.user.entity.User;
import com.querydsl.core.types.dsl.Expressions;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;

import java.time.LocalDate;

@RequiredArgsConstructor
public class UserProblemCountRepositoryImpl implements UserProblemCountRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    private static final QUserProblemCount userProblemCount = QUserProblemCount.userProblemCount;

    @Override
    public long sumTotalByUserAndSolvedDateBefore(User user, LocalDate cutoffDate) {

        Long result = queryFactory
                .select(Expressions.numberTemplate(Long.class, "coalesce(sum({0}), 0)", userProblemCount.solvedCount))
                .from(userProblemCount)
                .where(
                        userProblemCount.user.eq(user),
                        userProblemCount.solvedDate.lt(cutoffDate)
                )
                .fetchOne();

        return result != null ? result : 0L;
    }

    @Override
    public long sumMonthlyByUserAndSolvedDateBetween(User user, LocalDate startDate, LocalDate cutoffDate) {

        Long result = queryFactory
                .select(Expressions.numberTemplate(Long.class, "coalesce(sum({0}), 0)", userProblemCount.solvedCount))
                .from(userProblemCount)
                .where(
                        userProblemCount.user.eq(user),
                        userProblemCount.solvedDate.goe(startDate),
                        userProblemCount.solvedDate.lt(cutoffDate)
                )
                .fetchOne();

        return result != null ? result : 0L;
    }
}
