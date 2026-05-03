package co.kr.climingo.domain.ai.constants;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public enum AiApiEndpoint {

    HEALTH("/health"),

    BODY_EMBEDDING("/body-embedding"),
    WALL_EMBEDDING("/walls/embeddings"),
    PROBLEM_EMBEDDING("/problems/embeddings"),

    WALL_SEARCH("/walls/search"),

    CLASSIFY_USER_PROBLEMS("/user-problems/classify");


    private final String path;

    public String getUrl(String baseUrl) {
        return baseUrl + path;
    }
}