package co.kr.climingo.common.handler;

import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.common.response.ResponseBody;
import co.kr.climingo.domain.ai.exception.AiServerException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.stream.Collectors;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    @ExceptionHandler(GlobalException.class)
    public ResponseEntity<ResponseBody<Void>> handleGlobalException(GlobalException e) {
        return ResponseEntity.status(e.getErrorCode().getStatus())
                .body(ResponseBody.error(e.getErrorCode()));
    }

    @ExceptionHandler(AiServerException.class)
    public ResponseEntity<ResponseBody<Void>> handleAiServerException(AiServerException e) {
        log.warn("AI server request failed. statusCode={}, message={}",
                e.getStatusCode(),
                e.getMessage()
        );

        return ResponseEntity.status(e.getStatusCode())
                .body(ResponseBody.error(
                        e.getStatusCode(),
                        e.getMessage()
                ));
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException e,
            HttpHeaders headers,
            HttpStatusCode status,
            WebRequest request
    ) {
        String errorMessage = buildValidationMessage(e);

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ResponseBody.error(HttpStatus.BAD_REQUEST.value(), errorMessage));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ResponseBody<Void>> handleUnhandledException(Exception e) {
        log.error("Unhandled exception", e);

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ResponseBody.error(
                        HttpStatus.INTERNAL_SERVER_ERROR.value(),
                        "서버 내부 오류"
                ));
    }

    private String buildValidationMessage(MethodArgumentNotValidException e) {
        return e.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(this::formatFieldError)
                .collect(Collectors.joining(", "));
    }

    private String formatFieldError(FieldError fieldError) {
        return fieldError.getField() + ": " + fieldError.getDefaultMessage();
    }
}