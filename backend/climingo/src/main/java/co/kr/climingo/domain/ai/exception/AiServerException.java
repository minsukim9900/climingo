package co.kr.climingo.domain.ai.exception;

import lombok.Getter;

@Getter
public class AiServerException extends RuntimeException {

    private final int statusCode;

    public AiServerException(int statusCode, String message) {
        super(message);
        this.statusCode = statusCode;
    }
}