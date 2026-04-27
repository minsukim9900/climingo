# Controller & API Patterns

## Controller 기본 템플릿

```java
@RestController
@RequestMapping("/api/v1/attempts")
@RequiredArgsConstructor
public class AttemptController {

    private final AttemptService attemptService;

    @PostMapping
    public ResponseEntity<CreateAttemptResponse> createAttempt(
            @Valid @RequestBody CreateAttemptRequest request) {

        CreateAttemptResponse response = attemptService.createAttempt(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{attemptId}")
    public ResponseEntity<GetAttemptResponse> getAttemptById(
            @PathVariable Long attemptId) {

        GetAttemptResponse response = attemptService.findAttemptById(attemptId);

        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<GetAttemptResponse>> getAttemptsByUserId(
            @RequestParam Long userId) {

        List<GetAttemptResponse> responses = attemptService.findAttemptsByUserId(userId);

        return ResponseEntity.ok(responses);
    }

    @PatchMapping("/{attemptId}/result")
    public ResponseEntity<Void> updateAttemptResult(
            @PathVariable Long attemptId,
            @Valid @RequestBody UpdateAttemptResultRequest request) {

        attemptService.updateAttemptResult(attemptId, request);

        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{attemptId}")
    public ResponseEntity<Void> deleteAttempt(@PathVariable Long attemptId) {

        attemptService.deleteAttempt(attemptId);

        return ResponseEntity.noContent().build();
    }
}
```

---

## 규칙

### URL 설계

```
/api/v1/{도메인_복수형}

POST   /api/v1/members              → 생성
GET    /api/v1/members/{userId}   → 단건 조회
GET    /api/v1/members              → 목록 조회
PUT    /api/v1/members/{userId}   → 전체 수정
PATCH  /api/v1/members/{userId}   → 부분 수정
DELETE /api/v1/members/{userId}   → 삭제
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

### ResponseEntity 사용

```java
// 201 Created
return ResponseEntity.status(HttpStatus.CREATED).body(response);

// 200 OK
return ResponseEntity.ok(response);

// 204 No Content (수정/삭제 성공, 응답 본문 없음)
return ResponseEntity.noContent().build();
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
POST   /api/v1/members              사용자 등록
GET    /api/v1/members/{userId}   사용자 조회
PUT    /api/v1/members/{userId}   프로필 수정
```

### Gym
```
POST   /api/v1/gyms                 암장 등록
GET    /api/v1/gyms                 암장 목록
GET    /api/v1/gyms/{gymId}         암장 상세
```

### Problem
```
POST   /api/v1/problems             문제 등록
GET    /api/v1/problems?gymId=      암장별 문제 목록
GET    /api/v1/problems/{problemId} 문제 상세
```

### Attempt
```
POST   /api/v1/attempts             시도 기록 등록
GET    /api/v1/attempts?userId=   사용자별 시도 목록
GET    /api/v1/attempts/{attemptId} 시도 상세
PATCH  /api/v1/attempts/{id}/result 결과 수정 (AI 판별 수정용)
DELETE /api/v1/attempts/{attemptId} 시도 삭제
```

### Statistics
```
GET    /api/v1/statistics?userId= 사용자 통계 (유형별 성공률, 강약점)
```

### Recommendation
```
GET    /api/v1/recommendations?userId=&problemId=  체형 유사 성공 영상 추천
```

---

## 체크리스트

- [ ] `@RestController` + `@RequestMapping("/api/v1/{복수형}")`
- [ ] Controller 조회 메서드는 `get`으로 시작
- [ ] `@Valid @RequestBody` 조합
- [ ] 적절한 HTTP Status 반환 (201, 200, 204)
- [ ] Entity 직접 반환 금지 → DTO 사용
- [ ] Service 주입은 `@RequiredArgsConstructor`
