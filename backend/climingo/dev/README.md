# Dev Documentation

## 구조

```
dev/
├── active/          # 현재 진행 중인 작업
│   └── [task-name]/
│       ├── [task-name]-plan.md      # 구현 계획
│       ├── [task-name]-context.md   # 세션 컨텍스트
│       └── [task-name]-tasks.md     # 체크리스트
└── completed/       # 완료된 작업 아카이브
```

## 사용법

1. `/dev-docs "Member CRUD API"` → 계획 생성
2. 리뷰 후 "start implementation" → 구현 시작
3. `/dev-docs-update` → 컨텍스트 리셋 전 문서 업데이트 
