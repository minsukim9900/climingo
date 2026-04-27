#!/bin/bash
set -e

# 수정된 .java 파일을 추적합니다.
# 이 정보는 gradle-compile-check에서 사용됩니다.

tool_info=$(cat)
tool_name=$(echo "$tool_info" | jq -r '.tool_name // empty')
file_path=$(echo "$tool_info" | jq -r '.tool_input.file_path // empty')
session_id=$(echo "$tool_info" | jq -r '.session_id // empty')

if [[ ! "$tool_name" =~ ^(Edit|MultiEdit|Write)$ ]] || [[ -z "$file_path" ]]; then
    exit 0
fi

# Java 파일만 추적
if [[ ! "$file_path" =~ \.(java|yml|yaml|properties|gradle)$ ]]; then
    exit 0
fi

cache_dir="$CLAUDE_PROJECT_DIR/.claude/build-cache/${session_id:-default}"
mkdir -p "$cache_dir"
echo "$file_path" >> "$cache_dir/modified-files.txt"
sort -u "$cache_dir/modified-files.txt" -o "$cache_dir/modified-files.txt"

exit 0
