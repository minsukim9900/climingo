---
description: 최근 작성/수정된 코드를 code-architecture-reviewer 에이전트로 리뷰합니다.
argument-hint: 
(선택) 특정 도메인명 (ex: "Attempt", "User") — 생략 시 최근 변경 파일 전체 리뷰
---

Use the `code-architecture-reviewer` agent to review the code described below.

## 리뷰 대상

$ARGUMENTS 가 있으면 → `$ARGUMENTS` 도메인 관련 파일 전체
$ARGUMENTS 가 없으면 → `git diff HEAD` 또는 최근 수정된 파일 전체

## 에이전트 지시사항

code-architecture-reviewer 에이전트를 실행하여 다음을 수행하세요:

1. 리뷰 대상 파일을 먼저 파악한다
   - $ARGUMENTS 가 있으면 해당 도메인 패키지(`src/main/java/co/kr/climingo/domain/$ARGUMENTS`) 전체
   - $ARGUMENTS 가 없으면 `git diff --name-only HEAD` 로 변경된 파일 목록 확인

2. CLAUDE.md와 `.claude/skills/springboot-dev-guidelines/SKILL.md`를 읽고 컨벤션 기준 파악

3. 각 파일을 아래 체크리스트 기준으로 검토
   - [ ] Controller → Service → Repository 레이어 준수
   - [ ] Entity: `@Builder(private)` + `of()`/`from()` 팩토리 + setter 없음
   - [ ] DTO: Record 사용 + 네이밍(동사+목적어+Request/Response) + `fromEntity()` 팩토리
   - [ ] 예외: `GlobalException(ErrorCode.XXX)` 패턴 사용 (IllegalArgumentException 금지)
   - [ ] Service: 클래스 레벨 `@Transactional(readOnly=true)` + 변경 메서드만 `@Transactional`
   - [ ] Controller: `@AuthenticationPrincipal`로 userId 추출 (하드코딩 금지)
   - [ ] Controller 반환 타입: `ResponseEntity<ResponseBody<T>>` 사용
   - [ ] 네이밍: Controller는 `get`, Service는 `find`
   - [ ] `System.out.println` 없음, `@Data` 없음

4. 리뷰 결과를 아래 형식으로 출력한다

---

## 출력 형식

```
## 코드 리뷰 결과

### 리뷰 대상 파일
- 파일명 (라인수)

### 🔴 Critical (반드시 수정)
| 파일 | 라인 | 문제 | 수정 방법 |

### 🟡 Important (권장 수정)
| 파일 | 라인 | 문제 | 수정 방법 |

### 🟢 Minor (선택 개선)
| 파일 | 라인 | 내용 |

### ✅ 잘 된 부분
- 항목

### 총평
한 줄 요약
```

리뷰가 끝나면 "수정할까요?" 라고 물어보고, 개발자 승인 후에만 코드를 수정한다.
