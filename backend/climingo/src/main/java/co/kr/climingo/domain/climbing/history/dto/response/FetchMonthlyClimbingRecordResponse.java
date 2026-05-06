package co.kr.climingo.domain.climbing.history.dto.response;

import java.util.List;

public record FetchMonthlyClimbingRecordResponse(
        int monthlyTotalCount,
        List<DailyCountResponse> dailyCounts
) {
    public static FetchMonthlyClimbingRecordResponse of(int monthlyTotalCount, List<DailyCountResponse> dailyCounts) {
        return new FetchMonthlyClimbingRecordResponse(monthlyTotalCount, dailyCounts);
    }
}
