package co.kr.climingo.domain.climbing.history.dto.response;

import java.util.List;

public record FetchDailyClimbingRecordResponse(
        int monthlyTotalCount,
        List<UserVideoResponse> videos,
        List<ProblemResponse> problems
) {
    public static FetchDailyClimbingRecordResponse of(
            int monthlyTotalCount,
            List<UserVideoResponse> videos,
            List<ProblemResponse> problems
    ) {
        return new FetchDailyClimbingRecordResponse(monthlyTotalCount, videos, problems);
    }
}
