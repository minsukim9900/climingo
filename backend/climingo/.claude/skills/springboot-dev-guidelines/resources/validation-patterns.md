# Validation Patterns

## 기본 사용법

Request DTO에 Jakarta Validation 어노테이션을 적용하고, Controller에서 `@Valid`로 검증한다.

```java
// DTO
public record CreateUserRequest(
    @NotBlank(message = "닉네임은 필수입니다")
    @Size(max = 20, message = "닉네임은 20자 이하여야 합니다")
    String nickname,

    @Positive(message = "키는 양수여야 합니다")
    int height,

    @Positive(message = "몸무게는 양수여야 합니다")
    int weight,

    @Positive(message = "리치는 양수여야 합니다")
    Integer reach,

    Gender gender
) {
}

// Controller
@PostMapping
public ResponseEntity<CreateUserResponse> createMember(
        @Valid @RequestBody CreateUserRequest request) { ... }
```

---

## 자주 쓰는 어노테이션

| 어노테이션 | 대상 | 설명 |
|-----------|------|------|
| `@NotNull` | 객체 | null 불가 |
| `@NotBlank` | String | null, "", " " 불가 |
| `@NotEmpty` | String, Collection | null, 빈 값 불가 |
| `@Size(min, max)` | String, Collection | 길이/크기 범위 |
| `@Positive` | 숫자 | 0보다 커야 함 |
| `@PositiveOrZero` | 숫자 | 0 이상 |
| `@Min(value)` | 숫자 | 최소값 |
| `@Max(value)` | 숫자 | 최대값 |
| `@Email` | String | 이메일 형식 |
| `@Pattern(regexp)` | String | 정규식 매칭 |
| `@Past` | 날짜 | 과거 날짜만 |
| `@PastOrPresent` | 날짜 | 과거 또는 오늘 |

---

## 클라이밍 서비스 검증 예시

```java
public record CreateAttemptRequest(
    @NotNull(message = "사용자 ID는 필수입니다")
    Long userId,

    @NotNull(message = "문제 ID는 필수입니다")
    Long problemId,

    @NotNull(message = "시도 날짜는 필수입니다")
    @PastOrPresent(message = "미래 날짜는 입력할 수 없습니다")
    LocalDate attemptDate,

    @NotNull(message = "시도 결과는 필수입니다")
    AttemptResult result,

    String videoUrl
) {
}
```

```java
public record UpdateUserProfileRequest(
    @NotBlank(message = "닉네임은 필수입니다")
    @Size(max = 20)
    String nickname,

    @Min(value = 100, message = "키는 100cm 이상이어야 합니다")
    @Max(value = 250, message = "키는 250cm 이하여야 합니다")
    int height,

    @Min(value = 30, message = "몸무게는 30kg 이상이어야 합니다")
    @Max(value = 200, message = "몸무게는 200kg 이하여야 합니다")
    int weight,

    @Min(value = 100) @Max(value = 300)
    Integer reach
) {
}
```

---

## 검증 실패 처리

`GlobalExceptionHandler`에서 `MethodArgumentNotValidException`을 잡아 처리한다.

```java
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
```

응답 예시:
```json
{
  "statusCode": 400,
  "message": "nickname: 닉네임은 필수입니다, height: 키는 양수여야 합니다",
  "errorCode": 400
}
```

---

## 비즈니스 검증 (Service 레이어)

Jakarta Validation으로 처리할 수 없는 비즈니스 규칙은 Service에서 직접 검증한다.

```java
@Transactional
public CreateUserResponse createMember(CreateUserRequest request) {

    // 비즈니스 검증: 닉네임 중복
    if (memberRepository.existsByNickname(request.nickname())) {
        throw new GlobalException(ErrorCode.DUPLICATE_NICKNAME);
    }

    User user = User.of(request.nickname(), request.height(),
            request.weight(), request.reach(), request.gender());
    User savedMember = memberRepository.save(user);

    return CreateUserResponse.fromEntity(savedMember);
}
```

---

## 체크리스트

- [ ] Request DTO에 Jakarta Validation 어노테이션 적용
- [ ] 모든 어노테이션에 `message` 한글 메시지 설정
- [ ] Controller에 `@Valid @RequestBody` 적용
- [ ] `GlobalExceptionHandler`에 `MethodArgumentNotValidException` 처리
- [ ] 비즈니스 검증은 Service에서 GlobalException으로 처리
