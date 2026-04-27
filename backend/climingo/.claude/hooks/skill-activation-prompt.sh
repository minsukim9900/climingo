#!/bin/bash
set -e

# Skill Activation Prompt Hook
# 사용자 입력을 분석하여 관련 스킬을 안내합니다.

CLAUDE_PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(pwd)}"
RULES_FILE="$CLAUDE_PROJECT_DIR/.claude/skills/skill-rules.json"

if [ ! -f "$RULES_FILE" ]; then
    exit 0
fi

# 사용자 입력 읽기
USER_INPUT=$(cat | jq -r '.user_prompt // empty' 2>/dev/null || cat)

if [ -z "$USER_INPUT" ]; then
    exit 0
fi

INPUT_LOWER=$(echo "$USER_INPUT" | tr '[:upper:]' '[:lower:]')

# 키워드 매칭으로 관련 스킬 찾기
MATCHED_SKILLS=""

# Entity/DTO 관련
if echo "$INPUT_LOWER" | grep -qiE "entity|엔티티|도메인|모델|builder|팩토리"; then
    MATCHED_SKILLS="$MATCHED_SKILLS entity-patterns"
fi

# Controller/API 관련
if echo "$INPUT_LOWER" | grep -qiE "controller|api|endpoint|엔드포인트|rest|요청|응답"; then
    MATCHED_SKILLS="$MATCHED_SKILLS controller-api"
fi

# Service/Repository 관련
if echo "$INPUT_LOWER" | grep -qiE "service|repository|서비스|레포지토리|비즈니스 로직|트랜잭션"; then
    MATCHED_SKILLS="$MATCHED_SKILLS service-repository"
fi

# 예외 처리 관련
if echo "$INPUT_LOWER" | grep -qiE "exception|error|예외|에러|핸들러|globalexception"; then
    MATCHED_SKILLS="$MATCHED_SKILLS dto-exception"
fi

# 테스트 관련
if echo "$INPUT_LOWER" | grep -qiE "test|테스트|junit|mockito|검증"; then
    MATCHED_SKILLS="$MATCHED_SKILLS test-patterns"
fi

# 검증 관련
if echo "$INPUT_LOWER" | grep -qiE "validation|valid|검증|유효성"; then
    MATCHED_SKILLS="$MATCHED_SKILLS validation"
fi

if [ -n "$MATCHED_SKILLS" ]; then
    echo "💡 관련 스킬: $MATCHED_SKILLS → .claude/skills/springboot-dev-guidelines/ 참고" >&2
fi

exit 0
