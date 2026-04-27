# Service & Repository Patterns

## Service 기본 템플릿

```java
@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class AttemptService {

    private final AttemptRepository attemptRepository;
    private final UserRepository userRepository;
    private final ProblemRepository problemRepository;

    @Transactional
    public CreateAttemptResponse createAttempt(CreateAttemptRequest request) {

        User user = userRepository.findById(request.userId())
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_NOT_FOUND));

        Problem problem = problemRepository.findById(request.problemId())
                .orElseThrow(() -> new GlobalException(ErrorCode.PROBLEM_NOT_FOUND));

        Attempt attempt = Attempt.of(
                user, problem, request.attemptDate(),
                request.result(), request.videoUrl()
        );
        Attempt savedAttempt = attemptRepository.save(attempt);

        return CreateAttemptResponse.fromEntity(savedAttempt);
    }

    public GetAttemptResponse findAttemptById(Long attemptId) {

        Attempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new GlobalException(ErrorCode.ATTEMPT_NOT_FOUND));

        return GetAttemptResponse.fromEntity(attempt);
    }

    public List<GetAttemptResponse> findAttemptsByUserId(Long userId) {

        List<Attempt> attempts = attemptRepository.findByUserId(userId);

        return attempts.stream()
                .map(GetAttemptResponse::fromEntity)
                .toList();
    }

    @Transactional
    public void updateAttemptResult(Long attemptId, UpdateAttemptResultRequest request) {

        Attempt attempt = getAttemptOrThrow(attemptId);

        attempt.updateResult(request.result());
    }

    @Transactional
    public void deleteAttempt(Long attemptId) {

        Attempt attempt = getAttemptOrThrow(attemptId);

        attemptRepository.delete(attempt);
    }

    private Attempt getAttemptOrThrow(Long attemptId) {

        return attemptRepository.findById(attemptId)
                .orElseThrow(() -> new GlobalException(ErrorCode.ATTEMPT_NOT_FOUND));
    }
}
```

---

## Service 규칙

### @Transactional 전략

```java
@Service
@Transactional(readOnly = true)   // 클래스 레벨: 읽기 전용 기본
@RequiredArgsConstructor
public class AttemptService {

    @Transactional                 // 변경 메서드만 쓰기 트랜잭션
    public CreateAttemptResponse createAttempt(...) { ... }

    // 조회 메서드는 클래스 레벨 readOnly 적용됨
    public GetAttemptResponse findAttemptById(...) { ... }
}
```

### 메서드 네이밍

| 작업 | Service 메서드명 | 반환 타입 |
|------|-----------------|----------|
| 생성 | `createAttempt()` | `CreateAttemptResponse` |
| 단건 조회 | `findAttemptById()` | `GetAttemptResponse` |
| 여러 건 조회 | `findAttemptsByUserId()` | `List<GetAttemptResponse>` |
| 전체 조회 | `findAllAttempts()` | `List<GetAttemptResponse>` |
| 수정 | `updateAttemptResult()` | `void` 또는 Response |
| 삭제 | `deleteAttempt()` | `void` |

### 변수 네이밍

```java
// save 결과
Attempt savedAttempt = attemptRepository.save(attempt);

// 복수 건
List<Attempt> attempts = attemptRepository.findByUserId(userId);

// 전체 조회
List<Attempt> allAttempts = attemptRepository.findAll();
```

### Entity 조회 공통 패턴

```java
// 조회 + 없으면 예외 (GlobalException 사용)
Attempt attempt = attemptRepository.findById(attemptId)
        .orElseThrow(() -> new GlobalException(ErrorCode.ATTEMPT_NOT_FOUND));
```

반복되면 private 메서드로 추출:

```java
private Attempt getAttemptOrThrow(Long attemptId) {

    return attemptRepository.findById(attemptId)
            .orElseThrow(() -> new GlobalException(ErrorCode.ATTEMPT_NOT_FOUND));
}
```

### 변경감지 활용

JPA 변경감지를 사용하면 `save()` 호출 불필요:

```java
@Transactional
public void updateAttemptResult(Long attemptId, UpdateAttemptResultRequest request) {

    Attempt attempt = getAttemptOrThrow(attemptId);
    attempt.updateResult(request.result());
    // save() 불필요 — 트랜잭션 커밋 시 자동 반영
}
```

---

## Repository 기본 템플릿

```java
public interface AttemptRepository extends JpaRepository<Attempt, Long> {

    List<Attempt> findByUserId(Long userId);

    List<Attempt> findByUserIdAndProblemId(Long userId, Long problemId);

    List<Attempt> findByUserIdAndResult(Long userId, AttemptResult result);

    List<Attempt> findByUserIdAndAttemptDateBetween(
            Long userId, LocalDate startDate, LocalDate endDate
    );
}
```

### 커스텀 쿼리 (JPQL)

```java
public interface AttemptRepository extends JpaRepository<Attempt, Long> {

    @Query("SELECT a FROM Attempt a JOIN FETCH a.problem WHERE a.user.id = :userId")
    List<Attempt> findByUserIdWithProblem(@Param("userId") Long userId);

    @Query("SELECT a.problem.id, COUNT(a) FROM Attempt a " +
           "WHERE a.user.id = :userId AND a.result = 'SUCCESS' " +
           "GROUP BY a.problem.id")
    List<Object[]> countSuccessByProblem(@Param("userId") Long userId);
}
```

### N+1 주의

```java
// ❌ N+1 발생
List<Attempt> attempts = attemptRepository.findByUserId(userId);
attempts.forEach(a -> a.getProblem().getDifficulty());  // 각 attempt마다 problem 쿼리

// ✅ Fetch Join으로 해결
@Query("SELECT a FROM Attempt a JOIN FETCH a.problem WHERE a.user.id = :userId")
List<Attempt> findByUserIdWithProblem(@Param("userId") Long userId);
```

---

## 체크리스트

- [ ] 클래스 레벨 `@Transactional(readOnly = true)`, 변경 메서드만 `@Transactional`
- [ ] Service 조회 메서드는 `find`로 시작
- [ ] save 결과 변수: `saved + 엔티티명`
- [ ] 조회 실패 시 `new GlobalException(ErrorCode.XXX)` 패턴 사용
- [ ] Entity 직접 반환 금지 → DTO 변환
- [ ] N+1 주의 → 필요시 Fetch Join
