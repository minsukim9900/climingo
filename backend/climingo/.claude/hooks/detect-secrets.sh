#!/bin/bash
# .claude/hooks/detect-secrets.sh
# 파일 쓰기/수정 전 민감 정보 검출 → exit 2로 차단

input=$(cat)
file_path=$(echo "$input" | jq -r '.tool_input.file_path // empty')

if [ -z "$file_path" ]; then
  exit 0
fi

content=$(echo "$input" | jq -r '.tool_input.content // .tool_input.new_str // empty')

# 패턴 매칭: API 키, 비밀번호, 토큰
if echo "$content" | grep -qiE '(password|secret|api[_-]?key|token)\s*=\s*["\x27][^"\x27]{8,}'; then
  echo "BLOCKED: 하드코딩된 시크릿이 감지되었습니다."
  echo "application.yml 또는 환경변수를 사용하세요."
  exit 2
fi

# .env, .pem, 크레덴셜 파일 쓰기 방지
if echo "$file_path" | grep -qE '\.(env|key|pem)$|creds'; then
  echo "BLOCKED: 민감 파일 직접 생성이 차단되었습니다."
  exit 2
fi

exit 0
