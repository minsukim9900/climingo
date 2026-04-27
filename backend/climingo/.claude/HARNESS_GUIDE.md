# Climingo 백엔드 Claude 하네스 완전 가이드

> 이 문서는 .claude 폴더 구조, 각 파일의 역할, 전체 동작 흐름을 처음 보는 사람도 이해할 수 있도록 작성되었습니다.

---

## 1. 하네스(Harness)란?

Claude가 이 프로젝트에서 코드를 작성할 때 자동으로 따르는 **규칙과 자동화 시스템**입니다.

```
개발자가 Claude에게 요청
        ↓
[hooks] 요청 분석 → 관련 가이드 안내
        ↓
Claude가 코드 작성
        ↓
[hooks] 파일 수정 기록
        ↓
Claude가 응답 완료
        ↓
[hooks] Gradle 컴파일 자동 체크
```

하네스가 없으면 Claude는 매번 규칙을 새로 배워야 하지만, 하네스가 있으면 항상 이 프로젝트의 규칙을 따릅니다.

---

## 2. 전체 폴더 구조

```
climingo/.claude/
├── settings.json                          # 하네스 핵심 설정 (권한 + 훅)
├── HARNESS_GUIDE.md                       # 이 파일
│
├── hooks/                                 # 자동 실행 스크립트
│   ├── skill-activation-prompt.sh         # 요청 분석 → 관련 스킬 안내
│   ├── post-tool-use-tracker.sh           # 수정된 파일 목록 기록
│   ├── gradle-compile-check.sh            # 응답 종료 후 컴파일 체크
│   ├── detect-secrets.sh                  # 하드코딩된 시크릿 감지 차단
│   └── block-dangerous-cmds.sh            # 위험 명령어 차단
│
├── skills/
│   ├── skill-rules.json                   # 키워드별 스킬 트리거 규칙
│   └── springboot-dev-guidelines/
│       ├── SKILL.md                       # 전체 아키텍처 + 패키지 구조 가이드
│       └── resources/
│           ├── entity-patterns.md         # Entity 작성 패턴
│           ├── dto-exception-patterns.md  # DTO Record + 예외 처리 패턴
│           ├── service-repository-patterns.md  # Service/Repository 패턴
│           ├── controller-api-patterns.md # Controller/REST API 패턴
│           ├── test-patterns.md           # 테스트 작성 패턴
│           ├── validation-patterns.md     # 입력 검증 패턴
│           └── configuration.md          # application.yml 설정 가이드
│
├── commands/                              # 슬래시 명령어
│   ├── create-crud.md                     # /create-crud — CRUD API 자동 생성
│   ├── create-domain.md                   # /create-domain — 도메인 풀세트 생성
│   ├── create-test.md                     # /create-test — 테스트 코드 생성
│   ├── dev-docs.md                        # /dev-docs — 구현 계획서 생성
│   └── dev-docs-update.md                 # /dev-docs-update — 컨텍스트 한계 전 문서 저장
│
└── agents/                                # 전문 에이전트
    ├── README.md                          # 에이전트 목록 및 사용법
    ├── auto-error-resolver.md             # 빌드 에러 자동 해결
    ├── code-architecture-reviewer.md      # 코드 컨벤션 리뷰
    ├── plan-reviewer.md                   # 구현 계획 검토
    ├── refactor-planner.md                # 리팩토링 계획 수립
    ├── code-refactor-master.md            # 리팩토링 실행
    ├── documentation-architect.md         # 문서 생성
    └── web-research-specialist.md         # 기술 이슈 웹 리서치
```

---

## 3. settings.json — 하네스의 핵심

```json
{
  "permissions": {
    "allow": ["Edit:*", "Write:*", "MultiEdit:*", "Bash:*"],
    "defaultMode": "acceptEdits"
  },
  "hooks": {
    "UserPromptSubmit": [...],  // 요청 입력 시
    "PostToolUse": [...],       // 파일 수정 후
    "Stop": [...]               // 응답 완료 시
  }
}
```

### permissions
- `acceptEdits`: Claude가 파일 편집 시 자동 승인 (매번 확인 팝업 없음)
- `allow: ["Edit:*", "Write:*", ...]`: 파일 수정/쓰기/bash 실행 허용

### hooks 이벤트 3가지

| 이벤트 | 언제 실행? | 연결된 스크립트 |
|--------|-----------|----------------|
| `UserPromptSubmit` | 개발자가 메시지를 보낼 때 | `skill-activation-prompt.sh` |
| `PostToolUse` | Claude가 파일을 수정할 때마다 | `post-tool-use-tracker.sh` |
| `Stop` | Claude가 응답을 완료할 때 | `gradle-compile-check.sh` |

---

## 4. Hooks — 자동 실행 스크립트 상세

### 4-1. skill-activation-prompt.sh (UserPromptSubmit)

**역할**: 개발자의 요청 메시지를 분석해서 관련 스킬 파일을 안내합니다.

```
개발자: "User 엔티티 만들어줘"
        ↓
키워드 "엔티티" 감지
        ↓
stderr 출력: "💡 관련 스킬: entity-patterns → .claude/skills/springboot-dev-guidelines/ 참고"
```

감지하는 키워드 예시:
- `entity`, `엔티티`, `builder` → entity-patterns 안내
- `controller`, `api`, `endpoint` → controller-api 안내
- `test`, `테스트`, `junit` → test-patterns 안내

### 4-2. post-tool-use-tracker.sh (PostToolUse)

**역할**: Claude가 파일을 수정할 때마다 그 파일 경로를 기록합니다.

```
Claude가 User.java 수정
        ↓
.claude/build-cache/{세션ID}/modified-files.txt 에 경로 추가
```

```
# build-cache 파일 예시:
/path/to/User.java
/path/to/UserOnboardingService.java
```

`.java`, `.yml`, `.gradle` 파일만 추적하며, `sort -u`로 중복 제거합니다.

### 4-3. gradle-compile-check.sh (Stop)

**역할**: 응답이 끝나면 이번 세션에서 수정된 Java 파일이 있는지 확인하고, 있으면 컴파일 체크를 실행합니다.

```
Claude 응답 완료
        ↓
build-cache/modified-files.txt 에서 .java 파일 확인
        ↓
없으면 → exit 0 (체크 안 함)
있으면 → ./gradlew compileJava 실행
        ↓
성공: "✅ 컴파일 성공"
실패: "🚨 Java 컴파일 에러 발견" + 에러 메시지
        ↓
체크 후 modified-files.txt 초기화 (다음 세션 대비)
```

### 4-4. detect-secrets.sh

**역할**: 파일에 하드코딩된 비밀 정보를 감지해서 저장을 차단합니다.

차단 패턴:
- `password="abc123"` 같이 시크릿 값을 코드에 직접 입력
- `.env`, `.pem`, `.key` 파일 직접 생성 시도

```
Claude가 application.yml에 password=mypassword 작성 시도
        ↓
패턴 감지 → exit 2 (차단)
        ↓
"BLOCKED: 하드코딩된 시크릿이 감지되었습니다."
```

### 4-5. block-dangerous-cmds.sh

**역할**: 위험한 명령어를 차단합니다.

차단 패턴:
- `rm -rf /`
- `DROP DATABASE`, `DROP TABLE`, `TRUNCATE`
- `git push --force main/master`
- `chmod 777`
- `curl ... | sh`

---

## 5. Skills — 코딩 가이드 레퍼런스

### 5-1. SKILL.md (전체 아키텍처 가이드)

Claude가 이 프로젝트의 패키지 구조와 핵심 원칙을 파악하는 기준 문서입니다.

**패키지 구조**:
```
co.kr.climingo
├── auth/           # JWT 인증, OAuth2, 필터
├── common/         # 공통 설정, 예외, 응답 형식
└── domain/
    ├── user/       # 사용자 도메인 (현재 구현됨)
    ├── attempt/    # 시도 기록 (예정)
    ├── problem/    # 문제 (예정)
    └── ...
```

**핵심 원칙 7가지**:
1. Controller → Service → Repository 레이어 준수
2. Entity 직접 반환 금지 → DTO 변환
3. setter 금지 → 행위 메서드
4. Record DTO + 정적 팩토리 메서드
5. **ErrorCode enum → GlobalException 패턴** (프로젝트 실제 구현)
6. BDD 테스트 → @Nested + given/when/then
7. Service는 @Transactional(readOnly=true) 기본

### 5-2. 각 resources 파일 요약

| 파일 | 핵심 내용 |
|------|---------|
| `entity-patterns.md` | `@Builder(private)` + `of()` 팩토리 + 행위 메서드 템플릿 |
| `dto-exception-patterns.md` | Record DTO + **ErrorCode/GlobalException 패턴** + ResponseBody 응답 형식 |
| `service-repository-patterns.md` | `@Transactional(readOnly=true)` 전략 + `GlobalException` 조회 실패 처리 |
| `controller-api-patterns.md` | `/api/v1/{복수형}` URL + `ResponseEntity` 상태 코드 + `@Valid` |
| `test-patterns.md` | `@Nested` + BDD + `GlobalException` 예외 케이스 검증 |
| `validation-patterns.md` | Jakarta Validation + `GlobalException` 비즈니스 검증 |
| `configuration.md` | `application.yml` 구조 + OSIV 비활성화 + 로깅 설정 |

### 5-3. skill-rules.json

`skill-activation-prompt.sh`가 키워드를 어떻게 분류하는지 정의합니다.

```json
{
  "springboot-entity-patterns": {
    "promptTriggers": { "keywords": ["entity", "엔티티", "builder", ...] },
    "fileTriggers": { "contentPatterns": ["@Entity", "@Table"] }
  }
}
```

---

## 6. Commands — 슬래시 명령어

Claude에게 `/명령어`를 입력하면 해당 md 파일의 지시를 실행합니다.

### /dev-docs [기능명]

새 기능을 개발하기 전 **구현 계획서를 자동 생성**합니다.

```
/dev-docs Attempt CRUD API
        ↓
dev/active/attempt-crud-api/ 폴더 생성
        ↓
- attempt-crud-api-plan.md   (Phase별 구현 계획)
- attempt-crud-api-context.md (진행 상황 추적)
- attempt-crud-api-tasks.md  (체크리스트)
        ↓
계획 검토 후 "start implementation" 입력 시 코드 작성 시작
```

**사용 흐름**:
```
Phase 1: Entity + Repository  →  compileJava 통과 확인
Phase 2: ErrorCode + DTO      →  compileJava 통과 확인
Phase 3: Service + Controller →  compileJava 통과 확인
Phase 4: 테스트 작성          →  build 전체 통과 확인
```

### /dev-docs-update

컨텍스트 한계에 가까워졌을 때 **현재 작업 상태를 문서에 저장**합니다. 다음 대화에서 끊김 없이 이어서 작업할 수 있습니다.

### /create-domain [도메인명]

도메인 풀세트를 한번에 생성합니다.

```
/create-domain Attempt
        ↓
entity/Attempt.java
controller/AttemptController.java
service/AttemptService.java
repository/AttemptRepository.java
dto/request/CreateAttemptRequest.java
dto/response/GetAttemptResponse.java
common/exception/ErrorCode.java (에러 코드 추가)
```

### /create-crud [도메인 - 필드정보]

CRUD API 전체를 자동 생성합니다.

```
/create-crud Attempt - 날짜(LocalDate date), 결과(AttemptResult result)
```

### /create-test [대상 클래스]

테스트 코드를 자동 생성합니다.

```
/create-test AttemptService
        ↓
@ExtendWith(MockitoExtension.class)
@Nested + @DisplayName + BDD given/when/then 패턴으로 생성
```

---

## 7. Agents — 전문 에이전트

에이전트는 복잡한 작업을 독립적으로 처리하는 전문 Claude 인스턴스입니다.

### 에이전트 목록 및 사용 시점

```
새 기능 개발 전
  └─ /dev-docs 로 계획 생성
  └─ plan-reviewer → 계획 검토

코드 작성 후
  └─ code-architecture-reviewer → 컨벤션 준수 확인

빌드 실패 시
  └─ auto-error-resolver → 에러 자동 수정

코드 정리 필요 시
  └─ refactor-planner → 리팩토링 계획
  └─ code-refactor-master → 리팩토링 실행

문서 필요 시
  └─ documentation-architect → API/아키텍처 문서 생성

기술적으로 막힌 경우
  └─ web-research-specialist → 최신 기술 리서치
```

### auto-error-resolver 내부 동작

```
빌드 에러 발생
        ↓
1. ./gradlew compileJava 실행하여 에러 수집
2. 에러를 3단계로 분류:
   - Priority 1: 없는 클래스/임포트 (먼저 해결)
   - Priority 2: 타입 불일치/시그니처 오류
   - Priority 3: 위 2개로 인한 연쇄 에러 (자동 해결됨)
3. 각 에러 수정
4. ./gradlew compileJava 재실행하여 검증
5. 통과할 때까지 반복
```

### code-architecture-reviewer 체크 항목

이 에이전트는 다음 7가지 영역을 자동으로 검사합니다:

1. **레이어 아키텍처**: Controller → Service → Repository 준수 여부
2. **Entity 패턴**: `@Builder(private)`, `of()` 팩토리, setter 없음
3. **DTO 패턴**: Record 사용, 네이밍 규칙, `fromEntity()` 팩토리
4. **예외 처리**: `ErrorCode` → `GlobalException` 패턴 사용
5. **네이밍 규칙**: Controller는 `get`, Service는 `find`
6. **성능**: N+1 쿼리, Fetch Join 누락, 페이지네이션 없는 findAll
7. **테스트**: `@Nested`, BDD 스타일, 해피/예외 케이스 모두 작성

---

## 8. 프로젝트 예외 처리 패턴 (실제 구현)

> 이 프로젝트는 `BaseException/GeneralException` 패턴이 아니라 `ErrorCode/GlobalException` 패턴을 사용합니다.

```
ErrorCode.java (enum)
  ↓ 에러 코드 등록
GlobalException.java (RuntimeException)
  ↓ throw new GlobalException(ErrorCode.XXX)
GlobalExceptionHandler.java (@RestControllerAdvice)
  ↓ ResponseBody<Void>로 응답
```

### ErrorCode 번호 대역 규칙

```java
// auth (1000번대)
REFRESH_TOKEN_EXPIRED (1000)
USER_NOT_FOUND        (1001)
USER_NOT_AUTHENTICATED(1002)
ACCESS_DENIED         (1003)
ACCESS_TOKEN_INVALID  (1004)
DUPLICATE_NICKNAME    (1005)

// Attempt (2000번대) — 예정
// Problem (3000번대) — 예정
// Gym    (4000번대) — 예정
// 기타
DEMO_ERROR            (9999)
```

### 에러 응답 형식

```json
{
  "statusCode": 404,
  "message": "존재하지 않는 유저입니다.",
  "errorCode": 1001
}
```

---

## 9. 인증 흐름 전체 정리

```
[Google 로그인]
브라우저 → /oauth2/authorization/google
         → Google 로그인 페이지
         → CustomOAuth2UserService.loadUser()
             └─ providerId로 DB 조회
             └─ 없으면 User 신규 저장 (Role: USER)
         → OAuth2SuccessHandler.onAuthenticationSuccess()
             └─ Access Token 생성 (30분)
             └─ Refresh Token 생성 (7일)
             └─ 두 토큰을 HTTP-Only 쿠키에 설정
             └─ Refresh Token을 Redis에 저장 (키: refresh:{userId})
             └─ /swagger-ui.html 로 리다이렉트

[API 요청]
브라우저 → GET /api/v1/xxx (쿠키에 ACCESS_TOKEN 자동 포함)
         → JwtAuthFilter
             └─ 쿠키에서 ACCESS_TOKEN 추출
             └─ JWT 서명/만료 검증
             └─ 유효하면 SecurityContext에 userId 등록
         → SecurityConfig
             └─ 공개 경로 → 통과
             └─ 나머지 → SecurityContext에 인증 있으면 통과, 없으면 401
         → Controller (@AuthenticationPrincipal Long userId로 꺼냄)

[로그아웃]
브라우저 → POST /auth/logout
         → AuthService.logout()
             └─ 쿠키에서 Refresh Token 꺼내기
             └─ Redis에서 해당 userId의 토큰 삭제
             └─ 브라우저 쿠키 만료 (maxAge=0)
```

---