package co.kr.climingo.domain.user.dto.response;

import co.kr.climingo.domain.climbing.problemtype.entity.ProblemTypeKey;

import java.util.Map;

public record ProblemTypeCountsResponse(
        Long pinch,
        Long pocket,
        Long crimp,
        Long sloper,
        Long balance,
        Long dynamic
) {

    public static ProblemTypeCountsResponse fromTypeCountMap(Map<ProblemTypeKey, Long> typeCountMap) {

        return new ProblemTypeCountsResponse(
                typeCountMap.getOrDefault(ProblemTypeKey.PINCH, 0L),
                typeCountMap.getOrDefault(ProblemTypeKey.POCKET, 0L),
                typeCountMap.getOrDefault(ProblemTypeKey.CRIMP, 0L),
                typeCountMap.getOrDefault(ProblemTypeKey.SLOPER, 0L),
                typeCountMap.getOrDefault(ProblemTypeKey.BALANCE, 0L),
                typeCountMap.getOrDefault(ProblemTypeKey.DYNAMIC, 0L)
        );
    }
}
