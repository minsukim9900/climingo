package co.kr.climingo.s3.constant;

public enum S3ObjectKeyPrefix {

    SEARCH_WALL_IMAGE("images/search-walls"),
    WALL_IMAGE("images/walls"),
    BODY_IMAGE("images/body/users"),
    PROBLEM_SUBMISSION_VIDEO("videos/submissions/problems"),
    PROBLEM_TOP_IMAGE("images/problems"),
    AI_PROBLEM_HTML("html/ai/problems");

    private final String value;

    S3ObjectKeyPrefix(String value) {
        this.value = value;
    }

    public String value() {
        return value;
    }
}