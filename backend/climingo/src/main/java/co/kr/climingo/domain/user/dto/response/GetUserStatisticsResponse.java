package co.kr.climingo.domain.user.dto.response;

import co.kr.climingo.domain.user.entity.User;

import java.util.List;

public record GetUserStatisticsResponse(
        String nickname,
        Long monthlyCount,
        Long totalCount,
        ProblemTypeCountsResponse completedProblems,
        List<ProblemTypeInfo> strength,
        List<ProblemTypeInfo> focus,
        String aiChat,
        String aiChatStatus,
        Boolean shouldConnectSse
) {

    public static GetUserStatisticsResponse of(
            User user,
            long totalCount,
            long monthlyCount,
            ProblemTypeCountsResponse completedProblems,
            List<ProblemTypeInfo> strength,
            List<ProblemTypeInfo> focus
    ) {

        return new GetUserStatisticsResponse(
                user.getNickname(),
                monthlyCount,
                totalCount,
                completedProblems,
                strength,
                focus,
                null,
                null,
                false
        );
    }

    public static GetUserStatisticsResponse of(
            User user,
            long totalCount,
            long monthlyCount,
            ProblemTypeCountsResponse completedProblems,
            List<ProblemTypeInfo> strength,
            List<ProblemTypeInfo> focus,
            GetCachedAiChatResponse cachedAiChat
    ) {

        boolean hasCached = cachedAiChat != null;

        return new GetUserStatisticsResponse(
                user.getNickname(),
                monthlyCount,
                totalCount,
                completedProblems,
                strength,
                focus,
                hasCached ? cachedAiChat.fullContent() : null,
                hasCached ? "COMPLETE" : null,
                !hasCached
        );
    }
}
