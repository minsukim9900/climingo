---
description: Spring Boot 도메인 모듈 풀세트를 생성합니다 (Entity, Controller, Service, Repository, DTO, Exception)
argument-hint: 도메인명 (ex: "member", "attempt", "problem")
---

`.claude/skills/springboot-dev-guidelines/SKILL.md`를 읽고 패턴을 따라 도메인 모듈을 생성합니다.

## 입력
- 도메인명: $ARGUMENTS

## 생성할 파일
1. `entity/{Domain}.java` — @Builder(private) + 정적 팩토리 + 행위 메서드
2. `entity/enums/` — 필요한 enum
3. `controller/{Domain}Controller.java` — @RestController + @RequestMapping
4. `service/{Domain}Service.java` — @Service + @Transactional
5. `repository/{Domain}Repository.java` — JpaRepository 상속
6. `dto/request/Create{Domain}Request.java` — Record
7. `dto/response/Get{Domain}Response.java` — Record + fromEntity()
8. `common/exception/ErrorCode.java` — 도메인 에러 코드를 ErrorCode enum에 추가

모든 파일은 CLAUDE.md의 네이밍 컨벤션과 패턴 레퍼런스를 따릅니다.
