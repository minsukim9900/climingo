package co.kr.climingo.domain.user.repository;

import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import static co.kr.climingo.domain.user.entity.QUser.user;

@Repository
@RequiredArgsConstructor
public class UserRepositoryImpl implements UserRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    @Override
    public long updateBodyObjectKeyById(Long userId, String bodyObjectKey) {
        return queryFactory
                .update(user)
                .set(user.bodyObjectKey, bodyObjectKey)
                .where(user.id.eq(userId))
                .execute();
    }
}