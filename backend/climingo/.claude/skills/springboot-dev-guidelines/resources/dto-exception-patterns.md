# DTO & Exception Patterns

## DTO 규칙

### Record 사용

모든 DTO는 Java Record로 작성한다.

```java
public record CreateUserRequest(
    @NotBlank String nickname,
    @Positive int height,
    @Positive int weight,
    Integer reach,
    Gender gender
) {
}
```

### 네이밍

- **Request**: 동사 + 목적어 + Request → `CreateUserRequest`, `UpdateAttemptRequest`
- **Response**: 동사 + 목적어 + Response → `CreateUserResponse`, `GetAttemptResponse`
- **패키지**: `dto/request/`, `dto/response/` 분리

### 정적 팩토리 메서드

Entity → Response 변환 시 사용한다. Entity는 Builder, DTO는 `new`로 생성.

```java
public record GetUserResponse(
    Long userId,
    String nickname,
    int height,
    int weight,
    int reach,
    Gender gender
) {
    public static GetUserResponse fromEntity(User user) {
        return new GetUserResponse(
            user.getId(),
            user.getNickname(),
            user.getHeight(),
            user.getWeight(),
            user.getReach(),
            user.getGender()
        );
    }
}
```

파라미터 2개 이상으로 직접 생성할 때는 `of()`:

```java
public record CreateAttemptResponse(Long attemptId, AttemptResult result) {
    public static CreateAttemptResponse of(Long attemptId, AttemptResult result) {
        return new CreateAttemptResponse(attemptId, result);
    }
}
```

---

## 예외 처리 패턴

### 구조

```
ErrorCode (enum — 모든 에러 코드를 한곳에서 관리)
    ↓ 감싸서 throw
GlobalException (RuntimeException)
    ↓ 잡아서 처리
GlobalExceptionHandler (@RestControllerAdvice)
    ↓ 응답
ResponseBody<Void> (공통 응답 래퍼)
```

### 1. ErrorCode enum

모든 에러를 이 enum 하나에 추가한다. 도메인별로 번호 대역을 나눠 관리한다.

```java
@Getter
@RequiredArgsConstructor
public enum ErrorCode {

    // User (1000번대)
    USER_NOT_FOUND(NOT_FOUND, 1001, "유저를 찾을 수 없습니다."),
    DUPLICATE_NICKNAME(CONFLICT, 1002, "이미 사용 중인 닉네임입니다."),

    // Attempt (2000번대)
    ATTEMPT_NOT_FOUND(NOT_FOUND, 2001, "시도 기록을 찾을 수 없습니다."),
    INVALID_ATTEMPT_RESULT(BAD_REQUEST, 2002, "유효하지 않은 시도 결과입니다."),

    // Problem (3000번대)
    PROBLEM_NOT_FOUND(NOT_FOUND, 3001, "문제를 찾을 수 없습니다."),

    // Gym (4000번대)
    GYM_NOT_FOUND(NOT_FOUND, 4001, "암장을 찾을 수 없습니다."),
    ;

    private final HttpStatus status;
    private final int code;
    private final String message;
}
```

### 2. GlobalException

```java
@Getter
public class GlobalException extends RuntimeException {

    private final ErrorCode errorCode;

    public GlobalException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }
}
```

### 3. 사용법

```java
// 조회 실패
Attempt attempt = attemptRepository.findById(attemptId)
    .orElseThrow(() -> new GlobalException(ErrorCode.ATTEMPT_NOT_FOUND));

// 비즈니스 규칙 위반
if (isDuplicate) {
    throw new GlobalException(ErrorCode.DUPLICATE_NICKNAME);
}
```

### 4. GlobalExceptionHandler

```java
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    @ExceptionHandler(GlobalException.class)
    public ResponseEntity<ResponseBody<Void>> handleGlobalException(GlobalException e) {
        return ResponseEntity.status(e.getErrorCode().getStatus())
                .body(ResponseBody.error(e.getErrorCode()));
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException e,
            HttpHeaders headers,
            HttpStatusCode status,
            WebRequest request
    ) {
        String errorMessage = e.getBindingResult().getFieldErrors().stream()
                .map(err -> err.getField() + ": " + err.getDefaultMessage())
                .collect(Collectors.joining(", "));

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ResponseBody.error(HttpStatus.BAD_REQUEST.value(), errorMessage));
    }
}
```

### 5. 응답 형식 (ResponseBody)

성공 응답:
```json
{
  "statusCode": 200,
  "message": "OK",
  "data": { ... }
}
```

에러 응답:
```json
{
  "statusCode": 404,
  "message": "시도 기록을 찾을 수 없습니다.",
  "errorCode": 2001
}
```

---

## 체크리스트

- [ ] DTO는 Record 클래스
- [ ] 네이밍: 동사 + 목적어 + Request/Response
- [ ] request/, response/ 패키지 분리
- [ ] Entity→Response 변환은 `fromEntity()` 정적 팩토리
- [ ] 에러 코드는 `ErrorCode` enum에 추가 (도메인별 번호 대역 구분)
- [ ] `throw new GlobalException(ErrorCode.XXX)` 패턴 사용
