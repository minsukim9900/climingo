package co.kr.climingo.domain.ai.dto.response;

public record AiErrorResponse(
        Integer statusCode,
        String message,
        String code
) {
}