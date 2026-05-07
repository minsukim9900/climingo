package co.kr.climingo.domain.climbing.history.controller;

import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.climbing.history.dto.response.FetchDailyClimbingRecordResponse;
import co.kr.climingo.domain.climbing.history.dto.response.FetchMonthlyClimbingRecordResponse;
import co.kr.climingo.domain.climbing.history.service.ClimbingHistoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/users/me/records")
@RequiredArgsConstructor
public class ClimbingHistoryController {

    private final ClimbingHistoryService climbingHistoryService;

    @GetMapping("/monthly")
    public ResponseBody<FetchMonthlyClimbingRecordResponse> fetchMonthlyClimbingRecord(
            @AuthenticationPrincipal Long userId,
            @RequestParam int year,
            @RequestParam int month
    ) {
        FetchMonthlyClimbingRecordResponse response =
                climbingHistoryService.fetchMonthlyClimbingRecord(userId, year, month);

        return ResponseBody.success(response);
    }

    @GetMapping("/daily")
    public ResponseBody<FetchDailyClimbingRecordResponse> fetchDailyClimbingRecord(
            @AuthenticationPrincipal Long userId,
            @RequestParam int year,
            @RequestParam int month,
            @RequestParam int day
    ){
        FetchDailyClimbingRecordResponse response =
                climbingHistoryService.fetchDailyClimbingRecord(userId, year, month, day);
        return ResponseBody.success(response);
    }
}