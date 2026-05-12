package co.kr.climingo.domain.climbing.history.dto.response;

import java.util.List;

public record FetchDailyClimbingRecordResponse(
        int monthlyTotalCount,
        List<UserVideoResponse> videos
) {
    public static FetchDailyClimbingRecordResponse of(
            int monthlyTotalCount,
            List<UserVideoResponse> videos
    ) {
        return new FetchDailyClimbingRecordResponse(monthlyTotalCount, videos);
    }
}