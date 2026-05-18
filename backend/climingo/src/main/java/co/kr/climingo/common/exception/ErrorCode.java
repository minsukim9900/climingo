package co.kr.climingo.common.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

import static org.springframework.http.HttpStatus.*;

@Getter
@RequiredArgsConstructor
public enum ErrorCode {

    REFRESH_TOKEN_EXPIRED(UNAUTHORIZED, 1000, "로그인이 만료되었습니다. 다시 로그인해주세요."),
    USER_NOT_FOUND(NOT_FOUND, 1001, "사용자를 찾을 수 없습니다."),
    USER_NOT_AUTHENTICATED(UNAUTHORIZED, 1002, "로그인이 필요한 요청입니다."),
    ACCESS_DENIED(FORBIDDEN, 1003, "접근 권한이 없습니다."),
    ACCESS_TOKEN_INVALID(UNAUTHORIZED, 1004, "유효하지 않은 AccessToken 입니다."),
    DUPLICATE_NICKNAME(CONFLICT, 1005, "이미 사용 중인 닉네임입니다."),
    NICKNAME_NOT_RESERVED(BAD_REQUEST, 1006, "선점된 닉네임이 없습니다. 닉네임을 먼저 선택해주세요."),


    FILE_SIZE_EXCEEDED(HttpStatus.PAYLOAD_TOO_LARGE, 2000, "업로드 가능한 파일 크기를 초과했습니다."),
    UNSUPPORTED_MEDIA_TYPE(HttpStatus.UNSUPPORTED_MEDIA_TYPE, 2001, "지원하지 않는 파일 형식입니다."),
    INVALID_REQUEST(BAD_REQUEST, 2002, "잘못된 요청 값입니다."),

    CLIMBING_CENTER_NOT_FOUND(NOT_FOUND, 3000, "클라이밍 센터를 찾을 수 없습니다."),
    WALL_IMAGE_REQUIRED(BAD_REQUEST, 3001, "벽 이미지는 최소 1개 이상 등록해야 합니다."),
    WALL_IMAGE_COUNT_EXCEEDED(BAD_REQUEST, 3002, "벽 이미지는 최대 10개까지 등록할 수 있습니다."),
    INVALID_DEFAULT_WALL_IMAGE_COUNT(BAD_REQUEST, 3003, "기본 벽 이미지는 반드시 1개만 지정해야 합니다."),
    CLIMBING_CENTER_WALL_NOT_FOUND(NOT_FOUND, 3004, "클라이밍 센터 벽을 찾을 수 없습니다."),
    PROBLEM_IMAGE_REQUIRED(BAD_REQUEST, 3005, "문제 이미지는 최소 1개 이상 등록해야 합니다."),
    PROBLEM_IMAGE_COUNT_EXCEEDED(BAD_REQUEST, 3006, "문제 이미지는 최대 10개까지 등록할 수 있습니다."),
    PROBLEM_TYPE_REQUIRED(BAD_REQUEST, 3007, "문제 유형은 최소 1개 이상 선택해야 합니다."),
    PROBLEM_TYPE_NOT_FOUND(NOT_FOUND, 3008, "존재하지 않는 문제 유형이 포함되어 있습니다."),
    DUPLICATE_PROBLEM_TYPE(BAD_REQUEST, 3009, "중복된 문제 유형이 포함되어 있습니다."),
    INVALID_DEFAULT_PROBLEM_IMAGE_COUNT(BAD_REQUEST, 3010, "대표 문제 이미지는 반드시 1개만 지정해야 합니다."),
    PROBLEM_NOT_FOUND(NOT_FOUND, 3011, "문제를 찾을 수 없습니다."),
    BODY_EMBEDDING_NOT_FOUND(CONFLICT, 3012, "사용자의 체형 임베딩 정보가 존재하지 않습니다."),
    USER_PROBLEM_NOT_FOUND(NOT_FOUND, 3013, "사용자 문제 기록을 찾을 수 없습니다."),
    INQUIRY_ALREADY_PENDING(CONFLICT, 3014, "이미 문의가 접수된 상태입니다."),
    INQUIRY_NOT_ALLOWED(CONFLICT, 3015, "문의를 접수할 수 없는 상태입니다."),
    REVIEW_NOT_PENDING(BAD_REQUEST, 3016, "문의 접수 상태가 아닙니다."),
    AI_PROBLEM_VIDEO_NOT_FOUND(NOT_FOUND, 3017, "AI 문제 영상을 찾을 수 없습니다."),
    INVALID_HEIGHT_RANGE(BAD_REQUEST, 3018, "최소 키는 최대 키보다 클 수 없습니다."),

    DEMO_ERROR(BAD_REQUEST, 9999, "데모 에러입니다."),
    ;

    private final HttpStatus status;
    private final int code;
    private final String message;
}