package co.kr.climingo.common.querydsl;

import com.querydsl.core.types.Expression;
import com.querydsl.core.types.dsl.Expressions;
import com.querydsl.core.types.dsl.NumberExpression;

public final class QueryDslVectorExpressions {

    private static final String COSINE_DISTANCE_TEMPLATE = "cosine_distance({0}, {1})";

    private QueryDslVectorExpressions() {
    }

    public static NumberExpression<Double> cosineDistance(
            Expression<?> source,
            Object target
    ) {
        return Expressions.numberTemplate(
                Double.class,
                COSINE_DISTANCE_TEMPLATE,
                source,
                target
        );
    }
}