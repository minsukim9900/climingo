# Controller & API Patterns

## Controller 기본 템플릿

```java
@RestController
@RequestMapping("/attempts")
@RequiredArgsConstructor
public class AttemptController {

    private final AttemptService attemptService;

    @PostMapping
    public ResponseBody<CreateAttemptResponse> createAttempt(
            @Valid @RequestBody CreateAttemptRequest request) {

        CreateAttemptResponse response = attemptService.createAttempt(request);

        return ResponseBody.success(response);
    }

    @GetMapping("/{attemptId}")
    public ResponseBody<GetAttemptResponse> getAttemptById(
            @PathVariable Long attemptId) {

        GetAttemptResponse response = attemptService.findAttemptById(attemptId);

        return ResponseBody.success(response);
    }

    @GetMapping
    public ResponseBody<List<GetAttemptResponse>> getAttemptsByUserId(
            @RequestParam Long userId) {

        List<GetAttemptResponse> responses = attemptService.findAttemptsByUserId(userId);

        return ResponseBody.success(responses);
    }

    @PatchMapping("/{attemptId}/result")
    public ResponseBody<Void> updateAttemptResult(
            @PathVariable Long attemptId,
            @Valid @RequestBody UpdateAttemptResultRequest request) {

        attemptService.updateAttemptResult(attemptId, request);

        return ResponseBody.success(null);
    }

    @DeleteMapping("/{attemptId}")
    public ResponseBody<Void> deleteAttempt(@PathVariable Long attemptId) {

        attemptService.deleteAttempt(attemptId);

        return ResponseBody.success(null);
    }
}
```

---

## 규칙

### URL 설계

```
/{도메인_복수형}

POST   /attempts              → 생성
GET    /attempts/{attemptId}  → 단건 조회
GET    /attempts              → 목록 조회
PUT    /attempts/{attemptId}  → 전체 수정
PATCH  /attempts/{attemptId}  → 부분 수정
DELETE /attempts/{attemptId}  → 삭제
```

### 메서드 네이밍 (Controller는 get, Service는 find)

| HTTP Method | Controller 메서드명 |
|-------------|-------------------|
| POST | `createXxx()` |
| GET (단건) | `getXxxById()` |
| GET (여러 건) | `getXxxsByYyy()` |
| GET (전체) | `getAllXxx()` |
| PUT/PATCH | `updateXxx()` |
| DELETE | `deleteXxx()` |

### ResponseBody 사용

```java
// 200 OK (데이터 있음)
return ResponseBody.success(response);

// 200 OK (데이터 없음 - 수정/삭제)
return ResponseBody.success(null);
```

### @Valid 위치

```java
// @RequestBody에 @Valid 붙이기
public ResponseEntity<...> createMember(@Valid @RequestBody CreateUserRequest request) { ... }
```

### 페이지네이션

```java
@GetMapping
public ResponseEntity<Page<GetAttemptResponse>> getAttempts(
        @RequestParam Long userId,
        @PageableDefault(size = 20, sort = "attemptDate", direction = Sort.Direction.DESC)
        Pageable pageable) {

    Page<GetAttemptResponse> responses = attemptService.findAttemptsByUserId(userId, pageable);

    return ResponseEntity.ok(responses);
}
```

---

## 클라이밍 서비스 API 엔드포인트 목록

### User
```
GET    /users/me              내 정보 조회
PATCH  /users/me/nickname     닉네임 수정
PATCH  /users/me/height       키 수정
PATCH  /users/me/weight       몸무게 수정
PATCH  /users/me/reach        팔길이 수정
```

### Gym
```
POST   /gyms                  암장 등록
GET    /gyms                  암장 목록
GET    /gyms/{gymId}          암장 상세
```

### Problem
```
POST   /problems              문제 등록
GET    /problems?gymId=       암장별 문제 목록
GET    /problems/{problemId}  문제 상세
```

### Attempt
```
POST   /attempts              시도 기록 등록
GET    /attempts?userId=      사용자별 시도 목록
GET    /attempts/{attemptId}  시도 상세
PATCH  /attempts/{id}/result  결과 수정 (AI 판별 수정용)
DELETE /attempts/{attemptId}  시도 삭제
```

### Statistics
```
GET    /statistics?userId=    사용자 통계 (유형별 성공률, 강약점)
```

### Recommendation
```
GET    /recommendations?userId=&problemId=  체형 유사 성공 영상 추천
```

---

## 체크리스트

- [ ] `@RestController` + `@RequestMapping("/{복수형}")`
- [ ] Controller 조회 메서드는 `get`으로 시작
- [ ] `@Valid @RequestBody` 조합
- [ ] `ResponseBody.success(response)` 반환 (ResponseEntity 사용 금지)
- [ ] Entity 직접 반환 금지 → DTO 사용
- [ ] Service 주입은 `@RequiredArgsConstructor`
