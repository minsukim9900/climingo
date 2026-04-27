#!/bin/bash
set -e

# Gradle Compile Check Hook
# Stop 시점에 build-cache에 기록된 수정 파일을 읽어 Java 컴파일 에러를 체크합니다.

CLAUDE_PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(pwd)}"
HOOK_INPUT=$(cat)
SESSION_ID=$(echo "$HOOK_INPUT" | jq -r '.session_id // "default"')

cache_dir="$CLAUDE_PROJECT_DIR/.claude/build-cache/${SESSION_ID}"
modified_files="$cache_dir/modified-files.txt"

# 이번 세션에서 수정된 파일이 없으면 종료
if [ ! -f "$modified_files" ]; then
    exit 0
fi

# 수정된 파일 중 .java 파일만 필터링
JAVA_FILES=$(grep -E '\.java$' "$modified_files" || true)

if [ -z "$JAVA_FILES" ]; then
    exit 0
fi

echo "⚡ Gradle compile check..." >&2

cd "$CLAUDE_PROJECT_DIR"

# Gradle compileJava 실행
COMPILE_OUTPUT=$(./gradlew compileJava 2>&1) || true
COMPILE_EXIT=$?

# 체크 완료 후 캐시 파일 초기화 (다음 세션을 위해)
rm -f "$modified_files"

if [ $COMPILE_EXIT -ne 0 ]; then
    {
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo "🚨 Java 컴파일 에러 발견"
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo ""
        echo "$COMPILE_OUTPUT" | grep -E "error:|에러" | head -15
        echo ""
        echo "👉 auto-error-resolver 에이전트를 사용하여 에러를 수정하세요"
    } >&2
    exit 1
fi

echo "  ✅ 컴파일 성공" >&2
exit 0
