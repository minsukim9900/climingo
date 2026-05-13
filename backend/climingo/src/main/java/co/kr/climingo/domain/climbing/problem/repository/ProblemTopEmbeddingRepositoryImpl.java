package co.kr.climingo.domain.climbing.problem.repository;

import co.kr.climingo.domain.climbing.center.dto.response.SearchWallProblemResponse;
import co.kr.climingo.domain.climbing.problem.entity.QProblemTopEmbedding;
import com.querydsl.core.Tuple;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
@RequiredArgsConstructor
public class ProblemTopEmbeddingRepositoryImpl implements ProblemTopEmbeddingRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    private static final QProblemTopEmbedding problemTopEmbedding =
            QProblemTopEmbedding.problemTopEmbedding;

    @Override
    public List<SearchWallProblemResponse> findDefaultProblemTopImagesByWallId(
            Long climbingCenterWallId
    ) {
        List<Tuple> tuples = queryFactory
                .select(
                        problemTopEmbedding.problem.id,
                        problemTopEmbedding.topImageUrl
                )
                .from(problemTopEmbedding)
                .where(
                        problemTopEmbedding.problem.wall.id.eq(climbingCenterWallId),
                        problemTopEmbedding.isDefault.isTrue()
                )
                .orderBy(problemTopEmbedding.problem.id.asc())
                .fetch();

        return tuples.stream()
                .map(tuple -> new SearchWallProblemResponse(
                        tuple.get(problemTopEmbedding.problem.id),
                        tuple.get(problemTopEmbedding.topImageUrl)
                ))
                .toList();
    }
}
