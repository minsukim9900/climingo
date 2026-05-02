package co.kr.climingo.common.response;

import co.kr.climingo.common.exception.ErrorCode;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.springframework.http.HttpStatus;

import static lombok.AccessLevel.PRIVATE;

@Getter
@AllArgsConstructor(access = PRIVATE)
@Builder(access = PRIVATE)
public class ResponseBody<T> {
    private final int statusCode;
    private final String message;

    @JsonInclude(JsonInclude.Include.NON_NULL)
    private Integer errorCode;

    @JsonInclude(JsonInclude.Include.NON_NULL)
    private T data;

    public static ResponseBody<Void> success() {
        return ResponseBody.<Void>builder()
                .statusCode(HttpStatus.OK.value())
                .message(HttpStatus.OK.getReasonPhrase())
                .build();
    }

    public static <T> ResponseBody<T> success(T data) {
        return ResponseBody.<T>builder()
                .statusCode(HttpStatus.OK.value())
                .message(HttpStatus.OK.getReasonPhrase())
                .data(data)
                .build();
    }

    public static <T> ResponseBody<T> error(ErrorCode errorCode) {
        return ResponseBody.<T>builder()
                .statusCode(errorCode.getStatus().value())
                .message(errorCode.getMessage())
                .errorCode(errorCode.getCode())
                .build();
    }

    public static <T> ResponseBody<T> error(int status, String message) {
        return ResponseBody.<T>builder()
                .statusCode(status)
                .message(message)
                .errorCode(status)
                .build();
    }
}
