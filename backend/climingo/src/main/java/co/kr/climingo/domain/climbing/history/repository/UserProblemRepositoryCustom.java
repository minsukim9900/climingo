package co.kr.climingo.domain.climbing.history.repository;

import co.kr.climingo.domain.climbing.history.dto.SimilarProblemVideoDto;
import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.user.entity.User;

import java.time.LocalDate;
import java.util.List;

public interface UserProblemRepositoryCustom {

    List<TypeCountDto> findTypeCountsByUserAndStatusAndCompletedDate(
            User user,
            ProblemStatus status,
            LocalDate completedDate
    );

    List<TypeCountDto> findTypeCountsByUserAndStatus(
            User user,
            ProblemStatus status
    );

    List<SimilarProblemVideoDto> findSimilarProblemVideos(
            Long userId,
            Long problemId,
            float[] bodyEmbedding,
            Integer height,
            Integer reach,
            int limit
    );
}