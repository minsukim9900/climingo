# Current UIUX Audit

이 문서는 2026-05-19 기준 Climingo 프론트엔드의 현재 UI/UX 상태를 정리한 실행 backlog다. 장기 원칙은 `./uiux-overhaul-context.md`를 따른다.

## Audit Scope

- Browser QA: `NEXT_PUBLIC_UI_AUDIT_MODE=true UI_AUDIT_MODE=true pnpm dev --hostname 127.0.0.1 --port 3001`로 주요 모바일/데스크톱 화면 확인.
- Code audit: `shared/ui`, route finding, logbook, profile, survey, admin center/wall 흐름 확인.
- 실제 Google OAuth와 휴대폰 인증은 자동화가 안정적이지 않아 audit mock data로 대체했다.

## P0: User-Blocking Or Trust-Breaking

- Route finding body-analysis gate must explain why analysis is required and how to recover. Implemented first-pass recovery copy and retry states in `features/route-image-upload`.
- Upload/analyze failure states need retry affordance, not silent disabled CTAs. Implemented first-pass analyze error copy and retry label.
- Profile API failure must show a recoverable state instead of rendering `-` values. Implemented first-pass `EmptyState` retry in `widgets/profile`.
- Internal user-facing copy such as `체형 임베딩값` must be removed. Replaced with `체형 분석 준비 완료`, `추천에 반영` language in profile and survey.
- Recharts radar must not emit invalid `width(-1)` / `height(-1)` warnings during layout. Added positive min size clamp.
- Logbook delete/inquiry mutations should not be owned by widgets or exported from entities. Moved first-pass hooks to `features/logbook-record-actions`.

## P1: Accessibility And Mobile Interaction

- Shared interactive controls need visible keyboard focus states. First pass added focus-visible outlines to Button, IconButton, Toggle, ListItem, BottomNav, BottomSheet dismiss, CalendarDay.
- Touch targets should be at least 44px where feasible. First pass increased CalendarDay and BottomSheet dismiss target sizes; logbook delete action now uses 44px.
- Form controls need generated IDs and `aria-describedby` / `aria-invalid` links. First pass added this to `Input` and `SelectField`/`SelectTrigger` context.
- AppBar leading actions should consistently use a 44px hit area. Survey back action was fixed; other route-specific AppBar usages should be reviewed.
- SearchSelect should be validated against the WAI-ARIA combobox pattern in browser QA, especially focus return, escape, active descendant, and empty-result behavior.
- Manual dialogs should move toward Radix Dialog or existing BottomSheet/Dialog wrappers to guarantee focus trap, ESC, labels, and focus return.

## P2: Product Structure And Visual Design

- Home should become a task-oriented start point, not a dashboard card stack. Prioritize today's recommended action, recent progress, and one next training suggestion.
- Radar chart should stay secondary. Pair it with plain-language strengths, gaps, and next-action copy.
- Logbook should move toward a fast mobile timeline/session pattern: recent gym, route, attempt, send/fail, memo, fatigue in under 30 seconds.
- Survey should remain short and explain why each question is asked. First pass added helper copy; future work should consider step rhythm or progress if the form grows.
- Profile should present climbing identity and readiness, not just editable personal data. Body analysis upload should feel like a management section, not the page's hero.
- Admin center/wall screens should use dense list/table/filter patterns with status badges and recoverable actions instead of the same user-app card visual language.
- Wall TOP selection should support coordinate review, marker edit/delete, keyboard-accessible controls, and validation before upload.

## Shared UI Backlog

- `EmptyState`: added first reusable primitive with title, description, optional action/icon.
- `Dialog` / `AlertDialog`: add Radix-based shared wrapper before replacing admin manual dialogs.
- `PageHeader`: add only when adopted by multiple real pages; should support eyebrow, title, description, and responsive action.
- `MetricCard`: add only when home/profile/logbook metrics converge on one contract; should distinguish loading, empty, value, change, and explanation.
- `UploadDropzone`: extract after route, body-analysis, logbook video, and admin image upload state contracts are aligned.

## Verification Notes

- Existing Browser QA warning before this pass: external mock MP4 request can fail because it points to MDN media; not a product API failure.
- Existing browser warnings before this pass: Next Image ratio/LCP warnings on some media-heavy screens.
- `NEXT_PUBLIC_UI_AUDIT_MODE` must remain a development/audit-only flag. Before merge, confirm deployment environments do not enable it.
