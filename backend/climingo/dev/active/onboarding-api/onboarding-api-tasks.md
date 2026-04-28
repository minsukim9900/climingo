# onboarding-api Tasks
Last Updated: 2026-04-28

## Phase 1: Entity 수정 ✅ DONE
- [x] `User.java` — updateRole(Role) 행위 메서드 추가
- [x] `User.java` — updateSurveyInfo() → updateBodyInfo(Gender, Integer, Integer, Integer) 리네이밍
- [x] `./gradlew compileJava` passes

## Phase 2: Exception + DTO ✅ DONE
- [x] `ErrorCode.java` — NICKNAME_NOT_RESERVED(400, 1006) 추가
- [x] `RegisterNicknameRequest.java` — 신규 생성 (Record + @NotBlank + @Pattern)
- [x] `SurveyRequest.java` — nickname 필드 제거
- [x] `./gradlew compileJava` passes

## Phase 3: Redis Util ✅ DONE
- [x] `NicknameReservationUtil.java` — reserve / findReservedNickname / isReservedByOther / delete
- [x] `./gradlew compileJava` passes

## Phase 4: Service + Controller ✅ DONE
- [x] `UserOnboardingService.java` — registerNickname() + registerSurvey() (쿠키 재발급 포함)
- [x] `UserOnboardingController.java` — POST /onboarding/nickname + POST /onboarding/survey
- [x] `./gradlew compileJava` passes

## Phase 5: Test ✅ DONE
- [x] `UserOnboardingServiceTest.java` — 6개 테스트
- [x] `UserOnboardingControllerTest.java` — 6개 테스트
- [x] `./gradlew test --tests "co.kr.climingo.domain.user.*"` passes (31/31)

## Final Verification ✅ DONE
- [x] 모든 테스트 통과
- [x] CLAUDE.md 컨벤션 준수
- [x] Entity setter 없음, @Data 없음, System.out.println 없음
- [x] 모든 DTO가 Record
