package co.kr.climingo.domain.climbing.history.dto.response;

import java.time.LocalDate;

public record DailyCountResponse(
        String date,
        int count
) {
    public static DailyCountResponse of(LocalDate date, int count) {
        return new DailyCountResponse(date.toString(), count);
    }
}