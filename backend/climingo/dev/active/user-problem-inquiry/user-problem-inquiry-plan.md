# user-problem-inquiry Implementation Plan
Last Updated: 2026-05-15

## Overview
UserProblem에 대한 문의를 접수하는 POST /userProblem/{userProblemId}/inquiry API
새 Entity 없이 UserProblem.requestReview()로 reviewStatus를 PENDING으로 변경

## Implementation Phases

### Phase 1+2: Entity + DTO (Effort: S)
- 새 Entity/Repository 없음
- ErrorCode.java — INQUIRY_ALREADY_PENDING(CONFLICT, 3014) 추가
- Response: ResponseBody<Void> (별도 DTO 불필요)

### Phase 3: Service + Controller (Effort: S)
- UserProblemService.java — createInquiry(userId, userProblemId) 메서드 추가
  - `findByIdAndDeletedAtIsNull(userProblemId)` + 별도 `validateOwner()` 호출 (기존 deleteUserProblem 패턴 일관성 유지, NOT_FOUND/ACCESS_DENIED 정확히 구분)
- UserProblemController.java — POST /{userProblemId}/inquiry 엔드포인트 추가

### Phase 4: Test (Effort: S)
- UserProblemServiceTest.java — createInquiry 성공/실패 케이스 (@ExtendWith(MockitoExtension.class), @Nested)
- UserProblemControllerTest.java — @SpringBootTest + @AutoConfigureMockMvc + @MockitoBean (기존 프로젝트 패턴)

## API Endpoints
| Method | URL                                  | Description | Request           | Response           | HTTP Status |
|--------|--------------------------------------|-------------|-------------------|--------------------|-------------|
| POST   | /userProblem/{userProblemId}/inquiry | 문의하기     | PathVariable only | ResponseBody<Void> | 200 OK      |

## Exception Cases
| Exception                | HTTP Status | When                               |
|--------------------------|-------------|------------------------------------|
| USER_PROBLEM_NOT_FOUND   | 404         | 존재하지 않거나 삭제된 userProblem  |
| ACCESS_DENIED            | 403         | 본인 소유 문제가 아닌 경우          |
| INQUIRY_ALREADY_PENDING  | 409         | reviewStatus가 이미 PENDING인 경우  |

## Technical Decisions
- 새 Entity/Repository 생성 없음
- UserProblemService.createInquiry()가 핵심 로직 처리
- 조회: `findByIdAndDeletedAtIsNull()` + `validateOwner()` (NOT_FOUND/ACCESS_DENIED 명확히 구분)
- reviewStatus == PENDING이면 INQUIRY_ALREADY_PENDING(409) 반환 (APPROVE/REJECT 상태는 재문의 허용)
- 문의 성공 시 UserProblem.requestReview() 호출 → reviewStatus = PENDING
- Request Body 없음, Response Void, HTTP 200
