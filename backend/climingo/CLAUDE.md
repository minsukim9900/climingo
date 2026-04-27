# CLAUDE.md

이 프로젝트는 **클라이밍 기록/루트 파인딩 서비스**의 Spring Boot 백엔드입니다.
모든 작업에 아래 규칙을 항상 따르세요.

---

## 서비스 개요

클라이머의 등반 기록을 데이터로 축적하고, 체형·실력 기반으로 풀이 참고 영상을 추천하는 서비스.

---

## 핵심 규칙

- **Layered Architecture** — Controller → Service → Repository 준수
- **Entity setter 금지** — 행위 메서드 사용 (ex: `updateProfile()`, `addProblemType()`)
- **정적 팩토리 메서드** — Entity: `@Builder(access = AccessLevel.PRIVATE)` + `of()`/`from()`
- **DTO는 Record** — 네이밍: 동사 + 목적어 + Request/Response
- **예외는 ErrorCode enum** — `ErrorCode` → `GlobalException` → `GlobalExceptionHandler`
- **Controller 조회: get** / **Service 조회: find**
- **Entity 직접 반환 금지** — 반드시 DTO 변환
- **System.out.println 금지** — SLF4J Logger 사용
- **Lombok @Data 금지** — @Getter, @Builder 등 명시적 사용
- **파일 마지막줄 개행문자** — 모든 Java 파일
- **클래스/메서드 시작 후, return문 전에 개행**

---

## 네이밍 컨벤션

| 상황                   | 규칙              | 예시               |
| ---------------------- | ----------------- | ------------------ |
| save 결과              | saved + 엔티티    | `savedMember`      |
| 복수 건 조회           | 복수형            | `members`          |
| 전체 조회              | all + 엔티티      | `allMembers`       |
| 생성                   | create            | `createMember()`   |
| 단건 조회 (Controller) | get + by + 필드   | `getMemberById()`  |
| 단건 조회 (Service)    | find + by + 필드  | `findMemberById()` |
| 전체 조회              | getAll / findAll  | `getAllMembers()`  |
| 수정                   | update            | `updateMember()`   |
| 삭제                   | delete            | `deleteMember()`   |
| 정적 팩토리 (1개)      | from + 파라미터명 | `fromEntity()`     |
| 정적 팩토리 (2개+)     | of                | `of()`             |

---

## 도메인 용어

| 한국어    | 영어 (코드)    | 설명                                                                       |
| --------- | -------------- | -------------------------------------------------------------------------- |
| 사용자    | User           | 닉네임, 키, 몸무게, 팔길이(리치), 성별                                     |
| 암장      | Gym            | 클라이밍장 이름, 주소                                                      |
| 문제      | Problem        | 난이도, 색상, 섹터, 유형 태그                                              |
| 시도 기록 | Attempt        | 날짜, 문제, 결과, 영상 URL                                                 |
| 문제 유형 | ProblemType    | SLAB, OVERHANG, BALANCE, DYNAMIC, REACH, FOOTWORK, CRIMP, PINCH, ENDURANCE |
| 시도 결과 | AttemptResult  | SUCCESS, FAILURE, NEEDS_REVIEW                                             |
| 영상      | Video          | S3 업로드, URL, 썸네일                                                     |
| 통계      | Statistics     | 유형별 성공률, 강점/약점                                                   |
| 추천      | Recommendation | 체형 유사 매칭, 풀이 영상 추천                                             |

---

## 상세 가이드

| 필요한 상황          | 참고 파일                                                                           |
| -------------------- | ----------------------------------------------------------------------------------- |
| 전체 아키텍처        | `.claude/skills/springboot-dev-guidelines/SKILL.md`                                 |
| Entity 패턴          | `.claude/skills/springboot-dev-guidelines/resources/entity-patterns.md`             |
| DTO & 예외 처리      | `.claude/skills/springboot-dev-guidelines/resources/dto-exception-patterns.md`      |
| Service & Repository | `.claude/skills/springboot-dev-guidelines/resources/service-repository-patterns.md` |
| Controller & API     | `.claude/skills/springboot-dev-guidelines/resources/controller-api-patterns.md`     |
| 테스트 작성법        | `.claude/skills/springboot-dev-guidelines/resources/test-patterns.md`               |
| 검증 & Validation    | `.claude/skills/springboot-dev-guidelines/resources/validation-patterns.md`         |
| 설정 & 프로파일      | `.claude/skills/springboot-dev-guidelines/resources/configuration.md`               |
