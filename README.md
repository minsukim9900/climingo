# S14P31A402

## Husky 설정

이 저장소는 루트에 Husky와 commitlint를 설정해서 커밋 메시지가 Conventional Commits 형식을 따르는지 확인합니다.

```bash
npm install
```

`package.json`의 `prepare` 스크립트가 `husky`를 실행해서 Git hook을 설치합니다.

### 커밋 메시지 규칙

커밋 메시지는 아래 형식을 사용합니다.

```text
<type>[optional scope]: <description>
```

허용하는 type은 `feat`, `fix`, `refactor`, `docs`, `style`, `test`, `ci`입니다.

예시는 아래와 같습니다.

```text
feat(login): 로그인 API 개발
fix: access token refresh API 동작 오류 수정
docs(backend): README 오타 수정
```

호환성을 깨는 변경은 `!`를 붙입니다.

```text
feat(login)!: 회원가입 전 이메일 인증 기능 추가
```

### 현재 hook 동작

`.husky/commit-msg`는 커밋 메시지를 commitlint로 검사합니다.

```bash
npx --no -- commitlint --edit "$1"
```

`.husky/pre-push`는 원본 저장소의 `master` 브랜치로 직접 push하는 것을 막습니다.

### hook이 실행되지 않을 때

Unix/Linux/macOS 환경에서 hook 권한 문제가 있으면 아래 명령을 실행합니다.

```bash
chmod +x .husky/commit-msg
chmod +x .husky/pre-push
```
