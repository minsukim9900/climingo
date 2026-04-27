#!/bin/bash
# .claude/hooks/block-dangerous-cmds.sh
# 프로덕션에 영향을 줄 수 있는 위험 명령 차단

input=$(cat)
command=$(echo "$input" | jq -r '.tool_input.command // empty')

# 위험 명령 패턴
DANGEROUS_PATTERNS=(
  "rm -rf /"
  "DROP DATABASE"
  "DROP TABLE"
  "TRUNCATE"
  "git push.*--force.*main"
  "git push.*--force.*master"
  "chmod 777"
  "curl.*|.*sh"
)

for pattern in "${DANGEROUS_PATTERNS[@]}"; do
  if echo "$command" | grep -qiE "$pattern"; then
    echo "BLOCKED: 위험 명령이 감지되었습니다: $pattern"
    exit 2
  fi
done

exit 0
