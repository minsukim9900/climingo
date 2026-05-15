# user-problem-inquiry Context
Last Updated: 2026-05-15

## SESSION PROGRESS

### ✅ COMPLETED
- Phase 1+2: ErrorCode — INQUIRY_ALREADY_PENDING(CONFLICT, 3014, "이미 문의가 접수된 상태입니다.") 추가
- Phase 3: Implementation — UserProblemService.createInquiry() + UserProblemController POST /{userProblemId}/inquiry 추가
- ./gradlew compileJava PASS
- Phase 4: Tests — UserProblemServiceTest (6/6 passed) + UserProblemControllerTest (4/4 passed)
- ./gradlew build PASS

### 🟡 IN PROGRESS
- None

### ⚠️ BLOCKERS
- None

## Key Files

### 수정한 파일 (완료)
- `src/main/java/co/kr/climingo/common/exception/ErrorCode.java` — INQUIRY_ALREADY_PENDING(CONFLICT, 3014) 추가 (47줄)
- `src/main/java/co/kr/climingo/domain/climbing/history/service/UserProblemService.java` — createInquiry() 추가 (55줄)
- `src/main/java/co/kr/climingo/domain/climbing/history/controller/UserProblemController.java` — POST /{userProblemId}/inquiry 엔드포인트 추가 (39줄)

### 생성된 파일 (완료)
- `src/test/java/co/kr/climingo/domain/climbing/history/service/UserProblemServiceTest.java`
- `src/test/java/co/kr/climingo/domain/climbing/history/controller/UserProblemControllerTest.java`

### 참고 파일
- `src/main/java/co/kr/climingo/domain/climbing/history/entity/UserProblem.java`
- `src/main/java/co/kr/climingo/domain/climbing/history/entity/ReviewStatus.java`
- `src/main/java/co/kr/climingo/domain/climbing/history/repository/UserProblemRepository.java`

## Decisions
- 새 Entity/Repository 없음
- UserProblemService.createInquiry()가 핵심 로직 처리
- reviewStatus == PENDING이면 INQUIRY_ALREADY_PENDING(409) 반환
- 문의 성공 시 UserProblem.requestReview() 호출
- Response: ResponseBody<Void>

## Dependencies
- `UserProblem` entity (climbing.history)
- `UserProblemRepository` (climbing.history)
- `ReviewStatus` enum (climbing.history)
- `ErrorCode` (common.exception)

## Quick Resume
1. Read this file
2. Check tasks.md for remaining work
3. Read CLAUDE.md for conventions
4. Continue from the next unchecked task
