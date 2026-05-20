package co.kr.climingo.domain.user.service;

import co.kr.climingo.domain.user.dto.response.GetUserStatisticsResponse;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Component
public class UserAiChatPromptBuilder {

    public String build(GetUserStatisticsResponse stats) {

        String strengthList = stats.strength().isEmpty()
                ? "없음"
                : stats.strength().stream()
                .map(info -> info.name())
                .collect(Collectors.joining(", "));

        String focusList = stats.focus().isEmpty()
                ? "없음"
                : stats.focus().stream()
                .map(info -> info.name())
                .collect(Collectors.joining(", "));

        return String.format(
                """
                        당신은 클라이밍 코치입니다.
                        아래 사용자의 클라이밍 통계를 바탕으로 한국어 피드백을 작성해주세요.
                        
                        [사용자 통계]
                        - 총 완등 횟수: %d회
                        - 이번 달 완등: %d회
                        - 유형별 완등: pinch %d회, pocket %d회, crimp %d회, sloper %d회, balance %d회, dynamic %d회
                        - 강점 유형: %s
                        - 집중 필요 유형: %s
                        
                        작성 조건:
                        - 집중 필요 유형이 있으면, 해당 유형을 중심으로 왜 보완이 필요한지와 어떤 연습을 하면 좋은지 설명해주세요.
                        - 집중 필요 유형이 없음이면, 전반적으로 좋은 흐름을 유지하고 있다고 설명해주세요.
                        - 강점 유형이 있으면 한 문장으로 짧게 칭찬해주세요.
                        - 강점 유형이 없음이면 억지로 강점을 만들지 마세요.
                        - 친근하고 격려하는 톤으로 1문단, 3~4문장으로 작성해주세요.
                        """,
                stats.totalCount(),
                stats.monthlyCount(),
                stats.completedProblems().pinch(),
                stats.completedProblems().pocket(),
                stats.completedProblems().crimp(),
                stats.completedProblems().sloper(),
                stats.completedProblems().balance(),
                stats.completedProblems().dynamic(),
                strengthList,
                focusList
        );
    }
}
