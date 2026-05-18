package co.kr.climingo.domain.climbing.center.dto.response;

import java.util.List;

public record CompleteSearchWallImageResponse(
        String wallImageUrl,
        List<SearchWallProblemResponse> problems
) {
    public static CompleteSearchWallImageResponse of(
            String wallImageUrl,
            List<SearchWallProblemResponse> problems
    ) {
        return new CompleteSearchWallImageResponse(wallImageUrl, problems);
    }
}