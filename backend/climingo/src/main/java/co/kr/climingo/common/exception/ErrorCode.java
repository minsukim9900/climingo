package co.kr.climingo.common.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

import static org.springframework.http.HttpStatus.*;

@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    DEMO_ERROR(BAD_REQUEST, 9999, "데모 에러입니다."),

    REFRESH_TOKEN_EXPIRED(UNAUTHORIZED, 1000, "로그인이 만료되었습니다. 다시 로그인해주세요."),
    USER_NOT_FOUND(NOT_FOUND, 1001, "사용자를 찾을 수 없습니다."),
    USER_NOT_AUTHENTICATED(UNAUTHORIZED, 1002, "로그인이 필요한 요청입니다."),
    ACCESS_DENIED(FORBIDDEN, 1003, "접근 권한이 없습니다."),
    ACCESS_TOKEN_INVALID(UNAUTHORIZED, 1004, "유효하지 않은 AccessToken 입니다."),
    DUPLICATE_NICKNAME(CONFLICT, 1005, "이미 사용 중인 닉네임입니다."),
    NICKNAME_NOT_RESERVED(BAD_REQUEST, 1006, "선점된 닉네임이 없습니다. 닉네임을 먼저 선택해주세요.")
    ;

    private final HttpStatus status;
    private final int code;
    private final String message;
}

