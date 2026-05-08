# Frontend Git Convention

이 문서는 클밍고 Git 브랜치/커밋 컨벤션을 frontend 작업 컨텍스트에서 참조하기 위해 정리한 문서다.

## References

- [클밍고 Git 브랜치 컨벤션](https://www.notion.so/Git-34b477401a8280989615cb817f0d3538?pvs=21)
- [클밍고 Git 커밋 컨벤션](https://www.notion.so/Git-34b477401a8280989615cb817f0d3538?pvs=21)
- [Conventional Commits](https://www.conventionalcommits.org/)

## Branch Convention

기본적으로 Git Flow 전략을 따르지만 `release/` 브랜치는 사용하지 않는다.

| Branch               | Purpose                                                                               |
| -------------------- | ------------------------------------------------------------------------------------- |
| `main`               | 실제 배포가 진행되는 브랜치                                                           |
| `develop`            | 다음 출시 버전을 개발하는 브랜치. 기능 추가와 버그 수정 후 배포 가능한 상태를 만든다. |
| `<domain>/feature/*` | 기능 추가, 코드 수정, 문서 작성 등 특정 작업 단위 브랜치                              |
| `hotfix/*`           | `main`에서 생성하는 긴급 수정 브랜치. 수정 후 `main`과 `develop`에 병합하고 삭제한다. |

`<domain>/feature/*` 브랜치는 아래 형식을 따른다.

```text
<domain>/feature/<JIRA issue>-<work-unit>
```

`domain`은 `be`, `fe`, `infra` 중 하나를 사용한다.

```text
fe/feature/S14P31A402-138-frontend-mvp
be/feature/S14P31A101-1-docs-readme
```

작업이 끝난 `<domain>/feature/*` 브랜치는 `develop`에 병합하고 삭제한다.

## Commit Convention

커밋 메시지는 Conventional Commits 구조를 따른다.

```text
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

`type`, `scope`, footer token은 Conventional Commits와 git trailer convention에 맞춰 영문 토큰을 사용할 수 있다. 단, `description`과 `body`는 한글로 작성한다.

## Commit Types

| Type       | Usage                                       |
| ---------- | ------------------------------------------- |
| `feat`     | 새 기능 추가                                |
| `fix`      | 버그 수정                                   |
| `refactor` | 기능 추가나 버그 수정이 아닌 코드 구조 변경 |
| `docs`     | 문서만 수정                                 |
| `style`    | 코드 의미에 영향을 주지 않는 서식 변경      |
| `test`     | 테스트 추가 또는 수정                       |
| `ci`       | CI 구성 파일 및 스크립트 변경               |

scope는 프로젝트의 특정 부분을 설명하는 명사를 사용한다.

```text
feat(login): 로그인 API 개발
docs(frontend): README 오타 수정
refactor(route-finding): 루트 파인딩 페이지를 FSD 슬라이스로 분리
```

## Breaking Changes

호환성을 깨는 변경이 있으면 type 또는 scope 뒤에 `!`를 붙이고, body에 변경 사항을 작성한다.

```text
feat(login)!: 회원가입 전 이메일 인증 기능 추가

이메일 인증 코드를 전송하고 검증합니다.
이메일 인증을 받지 않으면 회원가입할 수 없습니다.
```

## Body And Footer

본문은 description 아래에 빈 줄 하나를 두고 작성한다.

```text
feat(login): 로그인 API 개발

로그인 API 기능을 개발했습니다.
```

푸터는 본문 아래에 빈 줄 하나를 두고 작성하며, git trailer convention을 따른다.

```text
fix: access token refresh API 동작 오류 수정

access token 발급이 안 되는 버그를 수정했습니다.

Reviewed-by: John
Refs: #123
```

푸터 토큰은 띄어쓰기 대신 `-`를 사용한다.

```text
Signed-off-by: Alice <alice@example.com>
Tests: pnpm checkpoint
Agent: gpt-5.5
```

## Detailed Rules

1. 커밋은 반드시 허용된 type으로 시작하고, `:`와 공백 뒤에 description을 한글로 작성한다.
2. scope는 선택 사항이며, 특정 부분을 설명하는 명사를 사용한다.
3. 커밋에 호환성을 깨는 변경이 있으면 `!`를 사용한다.
4. 본문은 한글로 작성하며, 여러 줄로 작성할 수 있다.
5. 푸터 값은 공백과 줄바꿈을 포함할 수 있고, 다음 토큰/구분자 쌍 전까지 포함한다.
6. 커밋 type의 대소문자는 root commitlint 설정에서 무시한다.

## Tips

- 커밋 제목 대소문자는 일관성을 유지한다.
- 두 가지 이상의 커밋 유형이 섞이면 여러 커밋으로 나눈다.
- `fix`는 PATCH, `feat`은 MINOR, breaking change는 MAJOR 기준으로 사용할 수 있다.
