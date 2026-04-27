---
description: 지정된 클래스에 대한 테스트 코드를 생성합니다.
argument-hint: 대상 클래스 (ex: "AttemptService", "MemberController")
---

`.claude/skills/springboot-dev-guidelines/resources/test-patterns.md`를 읽고 패턴을 따릅니다.

## 입력
- 대상 클래스: $ARGUMENTS

## 규칙
- 테스트 폴더 구조 = 프로덕션 코드와 동일
- @Nested로 메서드별 해피/예외 케이스 그룹화
- BDD 스타일: given / when / then
- 메서드명: given조건_when행위_then결과
- Service → Mockito 단위 테스트
- Controller → @WebMvcTest + MockMvc
- Repository → @DataJpaTest
