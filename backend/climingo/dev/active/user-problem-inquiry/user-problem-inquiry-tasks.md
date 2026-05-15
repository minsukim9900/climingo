# user-problem-inquiry Tasks
Last Updated: 2026-05-15

## Phase 1+2: ErrorCode ✅ DONE
- [x] ErrorCode.java — INQUIRY_ALREADY_PENDING(CONFLICT, 3014) 추가
- [x] ./gradlew compileJava passes

## Phase 3: Service + Controller ✅ DONE
- [x] UserProblemService.java — createInquiry(userId, userProblemId) 추가
- [x] UserProblemController.java — POST /{userProblemId}/inquiry 엔드포인트 추가
- [x] ./gradlew compileJava passes

## Phase 4: Test ✅ DONE
- [x] UserProblemServiceTest.java — createInquiry 성공/실패 케이스
- [x] UserProblemControllerTest.java — POST /userProblem/{id}/inquiry
- [x] ./gradlew build passes

## Final Verification ✅ DONE
- [x] ./gradlew build passes
- [x] CLAUDE.md conventions followed
- [x] No Entity setters, no @Data, no System.out.println
