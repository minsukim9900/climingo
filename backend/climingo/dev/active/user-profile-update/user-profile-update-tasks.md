# user-profile-update Tasks
Last Updated: 2026-04-27

## Phase 1: Entity 행위 메서드 추가 ✅ DONE
- [x] `User.java` — `updateHeight(Short)`, `updateWeight(Short)`, `updateReach(Short)` 행위 메서드 추가
- [x] `./gradlew compileJava` passes

## Phase 2: DTO ✅ DONE
- [x] `UpdateNicknameRequest.java` — Record + @NotBlank + 닉네임 형식 검증
- [x] `UpdateHeightRequest.java` — Record + @NotNull + @Min(100) @Max(250)
- [x] `UpdateWeightRequest.java` — Record + @NotNull + @Min(30) @Max(200)
- [x] `UpdateReachRequest.java` — Record + @NotNull + @Min(100) @Max(250)
- [x] `./gradlew compileJava` passes

## Phase 3: Service + Controller ✅ DONE
- [x] `UserProfileService.java` — @Transactional + 필드별 update 메서드 4개
- [x] `UserProfileController.java` — @RestController + PATCH /users/me/{field} 4개
- [x] `./gradlew compileJava` passes

## Phase 4: Test ✅ DONE
- [x] `UserProfileServiceTest.java` — Mockito + @Nested (닉네임 중복 예외 포함)
- [x] `UserProfileControllerTest.java` — @SpringBootTest + MockMvc
- [x] `./gradlew test --tests "co.kr.climingo.domain.user.*"` passes (19/19)

## Final Verification ✅ DONE
- [x] 모든 테스트 통과
- [x] CLAUDE.md 컨벤션 준수 확인
- [x] Entity setter 없음, @Data 없음, System.out.println 없음
- [x] Controller: update 접두사 / Service: update 접두사
- [x] 모든 DTO가 Record
