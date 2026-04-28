# user-profile-update Context
Last Updated: 2026-04-27

## SESSION PROGRESS

### ✅ COMPLETED
- None

### 🟡 IN PROGRESS
- None

### ⚠️ BLOCKERS
- None

## Key Files

### 수정 파일
- `src/main/java/co/kr/climingo/domain/user/entity/User.java` — updateHeight/updateWeight/updateReach 행위 메서드 추가

### 생성 파일
- `src/main/java/co/kr/climingo/domain/user/dto/request/UpdateNicknameRequest.java`
- `src/main/java/co/kr/climingo/domain/user/dto/request/UpdateHeightRequest.java`
- `src/main/java/co/kr/climingo/domain/user/dto/request/UpdateWeightRequest.java`
- `src/main/java/co/kr/climingo/domain/user/dto/request/UpdateReachRequest.java`
- `src/main/java/co/kr/climingo/domain/user/service/UserProfileService.java`
- `src/main/java/co/kr/climingo/domain/user/controller/UserProfileController.java`
- `src/test/java/co/kr/climingo/domain/user/service/UserProfileServiceTest.java`
- `src/test/java/co/kr/climingo/domain/user/controller/UserProfileControllerTest.java`

## Decisions
- 온보딩(UserOnboardingController/Service)과 프로필 수정(UserProfileController/Service) 분리
- 닉네임 중복 검사는 서비스 레이어에서 UserRepository.existsByNickname() 활용
- 모든 수정 API는 ResponseBody<Void> + 200 OK 반환
- ErrorCode 추가 불필요 (USER_NOT_FOUND, DUPLICATE_NICKNAME 이미 존재)

## Dependencies
- `UserRepository` — findById, existsByNickname 활용
- `ErrorCode` — USER_NOT_FOUND(1001), DUPLICATE_NICKNAME(1005)
- `ResponseBody` — 공통 응답 래퍼

## Quick Resume
1. 이 파일 읽기
2. tasks.md에서 남은 작업 확인
3. CLAUDE.md 컨벤션 확인
4. 다음 미완료 태스크부터 구현 재개
