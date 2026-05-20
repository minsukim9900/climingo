# UIUX Overall Review

이 문서는 현재 Climingo 프론트엔드 화면 설계가 제품 목표에 맞는지 검토한 비판적 리뷰다. `current-uiux-audit.md`가 실행 backlog라면, 이 문서는 현재 UI/UX의 방향성이 적절한지 판단하고 이후 개편 기준을 정리한다.

## Review Basis

- 검토 기준: `uiux-overhaul-context.md`, `frontend-convention.md`, 현재 코드, audit mode browser QA 결과.
- 사용 관점: route finding, logbook, onboarding/profile, admin이라는 제품 과업별 적합성.
- 적용한 스킬: Climingo frontend design, frontend design, React UI quality, Tailwind v4 workflow, Toss frontend fundamentals.
- 활용한 리뷰 입력: visual design review, shared UI/storybook review, Next.js/FSD review, state/query review.
- 제한: 실제 Google OAuth와 휴대폰 인증은 검증하지 못했고, audit mock data로 화면을 확인했다.

## Executive Verdict

현재 UI/UX는 “기능 시연 가능한 모바일 앱” 수준까지는 올라와 있지만, Climingo라는 제품 설명에 비추어 보면 아직 “사용자가 등반장에서 빠르게 루트를 찾고, 운동 직후 기록하고, 다음 행동을 결정하는 경험”에는 충분히 맞지 않는다.

가져갈 점은 분명하다. 모바일 우선 app shell, bottom nav, warm orange brand, neutral surface, FSD 구조, Tailwind v4 token 기반, `shared/ui` 중심 설계는 좋은 출발점이다. 이번 개선으로 focus-visible, 44px touch target 일부, form aria 연결, 사용자 언어 copy, audit mode, `EmptyState` 같은 foundation도 생겼다.

하지만 현재 화면들은 제품 과업보다 “카드로 기능을 보여주는 구조”에 더 가깝다. 홈은 다음 행동을 제안하기보다 통계를 전시하고, 로그북은 30초 기록 플로우라기보다 업로드 폼이며, 프로필은 클라이밍 정체성보다 개인정보 수정 페이지에 가깝다. 관리자 화면도 professional/dense admin이라기보다 사용자 앱의 카드/list 스타일을 재사용한다.

즉, 지금 상태를 그대로 확장하기보다는 foundation은 유지하고, 화면별 IA와 visual language를 제품 과업 중심으로 재정의해야 한다.

## Keep

- `shared/ui`를 중심으로 공통 control을 만드는 방향은 유지한다.
- Tailwind CSS v4 `@theme static` token 구조와 semantic/component token 계층은 유지한다.
- warm orange primary와 neutral surface 조합은 Climingo의 energetic but approachable tone에 맞다.
- 모바일 max-width shell, bottom navigation, app bar 구조는 사용자 앱의 기본 골격으로 적합하다.
- route finding에서 “암장 + 벽 사진 + 체형 분석 기반 TOP 선택”으로 이어지는 핵심 컨셉은 제품 차별점으로 가져갈 만하다.
- logbook heatmap은 습관 형성과 기록 누적을 보여주는 좋은 고유 자산이다.
- admin wall detail에서 벽 이미지 위에 TOP marker를 배치하는 방식은 직관적인 관리 UX의 좋은 방향이다.
- `Input`, `Select`, `Button`, `IconButton`, `BottomSheet`, `CalendarDay` 등 foundation에 focus/touch/aria 품질을 넣기 시작한 것은 앞으로의 UI 개편을 가능하게 한다.

## Main Critique

### Product Fit

현재 화면은 “무엇을 할 수 있는지”는 보여주지만 “지금 무엇을 해야 하는지”를 강하게 이끌지 못한다.

- 홈은 `HomeGreeting`, `ClimbingSummarySection`, `ProblemTypeDistributionSection`을 순서대로 보여준다. `frontend/src/widgets/home/ui/home-page.tsx:12-17`
- 요약 카드와 레이더 차트가 먼저 보이지만, 오늘의 추천 루트, 이어서 기록하기, 최근 실패 복기 같은 primary task가 없다. `frontend/src/widgets/home/ui/climbing-summary-section.tsx:56-61`, `frontend/src/widgets/home/ui/problem-type-distribution-section.tsx:14-34`
- route finding은 핵심 과업에 가장 가깝지만, 결과 화면이 이전 업로드의 Jotai atom에 묶여 refresh/deep link에서 깨진다. `frontend/src/widgets/route-finding/ui/wall-route-selection-page.tsx:17-20`, `frontend/src/widgets/route-finding/ui/wall-route-selection-page.tsx:57-60`
- logbook create는 암장과 영상을 선택하는 데 그치며, 운동 직후 30초 기록에 필요한 빠른 선택, 최근값, 시도/완등/피로/메모 흐름이 부족하다. `frontend/src/widgets/logbook/ui/logbook-create-page.tsx:39-75`
- profile은 체형 분석과 수치 수정 중심이라 “나는 성장하는 클라이머다”라는 정체성/진행 상태를 충분히 만들지 못한다. `frontend/src/widgets/profile/ui/profile-page.tsx`
- admin은 높은 정보 밀도와 복구 가능한 workflow보다 card/list 기반 화면에 가깝다. `frontend/src/widgets/admin-centers/ui/list/admin-center-list.tsx:32-44`

### Visual Language

현재 visual language는 전체적으로 안전하고 일관적이지만, 화면 성격별 차이가 약하다.

- 사용자 앱, route finding, logbook, profile, admin이 모두 비슷한 rounded card, white surface, subtle shadow, orange accent를 공유한다.
- 이 일관성은 초기 구현에는 좋지만, 제품 맥락에서는 route finding은 rugged/action-oriented, logbook은 fast/habit-forming, profile은 calm/trustworthy, admin은 dense/professional이어야 한다.
- `rounded-3xl`, `shadow-semantic-card-subtle`, `bg-semantic-surface-container-default`, `p-5` 같은 조합이 여러 영역에 반복되어 hierarchy가 평평해진다. 예: `frontend/src/widgets/home/ui/climbing-summary-section.tsx:19`, `frontend/src/widgets/home/ui/training-insight-card.tsx:22`
- glass card 스타일은 AI insight에 쓰였지만, 실제 coaching credibility보다 decorative 느낌이 강하다. `frontend/src/widgets/home/ui/training-insight-card.tsx:22`
- admin wall detail의 inverse surface와 marker는 강점이지만, marker size가 `size-9`라 touch target과 조작 안정성이 약하다. `frontend/src/widgets/admin-walls/ui/detail/admin-wall-detail-page.tsx:243-257`

### Color

색상 방향은 유지할 수 있지만, semantic role이 아직 충분히 분리되지 않았다.

- orange primary는 climbing/sport/energy와 잘 맞는다. `frontend/src/app/styles/theme-colors.css:64-66`
- neutral text/surface 단계도 기본 readability에는 적합하다. `frontend/src/app/styles/theme-colors.css:74-89`, `frontend/src/app/styles/theme-colors.css:108-118`
- 다만 brand orange, selected state, warning-like orange가 넓게 쓰이면 CTA와 상태 신호가 섞일 수 있다.
- raw hex가 semantic/component token 안에도 남아 있어, 향후 palette 교체 시 영향 범위가 커진다. 예: `frontend/src/app/styles/theme-colors.css:66`, `frontend/src/app/styles/theme-colors.css:76`, `frontend/src/app/styles/theme-colors.css:88`, `frontend/src/app/styles/theme-colors.css:93-94`
- data visualization, climbing level, route problem type, selected marker, upload/dropzone 상태 색상은 별도 semantic role로 더 분리해야 한다.

### Typography

role-based typography token 방향은 좋다. 유지해야 한다.

- button, input, select, body, section title 등 역할 기반 token이 존재한다.
- 다만 현재 화면 hierarchy는 type scale보다 카드 배치와 whitespace에 더 의존한다.
- 홈 지표와 프로필 수치에는 metric role이 필요하고, admin에는 admin-cell/admin-heading 같은 dense UI role이 필요하다.
- `ANALYSIS`, `STRENGTH`, `FOCUS` 같은 영어 tag는 제품 tone을 약하게 만든다. 한국어 서비스라면 “분석”, “강점”, “보완점” 또는 더 구체적인 action copy가 낫다. `frontend/src/widgets/home/ui/training-insight-card.tsx:23-34`

### Components

이번 foundation 개선은 올바른 방향이다. 하지만 아직 overhaul-ready는 아니다.

- `Button`은 cva 기반 variant 구조가 좋고 focus-visible도 추가됐다. `frontend/src/shared/ui/button.tsx:7-25`
- 하지만 `sm`, `md`, `lg`가 min-height를 보장하지 않아 터치 target이 사용처에 따라 깨질 수 있다. `frontend/src/shared/ui/button.tsx:15-23`
- `Input`과 `SelectField`는 id/helper/error aria 연결이 생겨 접근성 foundation이 좋아졌다. `frontend/src/shared/ui/input.tsx:52-56`, `frontend/src/shared/ui/select.tsx:139-169`
- `Input`과 `SelectField`의 helper/error message가 `absolute top-full`이라 긴 copy, 작은 화면, 폼 간격에서 겹침 위험이 있다. `frontend/src/shared/ui/input.tsx:19-20`, `frontend/src/shared/ui/select.tsx:22-23`
- `EmptyState`는 필요한 primitive지만 `h2`를 고정 렌더링해 페이지 heading hierarchy를 깨뜨릴 수 있다. `frontend/src/shared/ui/empty-state.tsx:36-38`
- `SearchSelect`는 combobox 구조를 직접 구현했으나 no-result가 plain `div`라 screen reader live announcement가 없다. `frontend/src/shared/ui/search-select.tsx:261-264`
- `SearchSelect` dropdown과 option spacing은 raw Tailwind scale에 의존한다. `frontend/src/shared/ui/search-select.tsx:230-243`
- shared UI stories가 생긴 것은 좋지만, `SearchSelect` story는 args를 실제 렌더에 반영하지 않아 Controls 기반 검토가 약하다. `frontend/src/shared/ui/search-select.stories.tsx`

### Layout And IA

화면 구성은 모바일 앱 형태를 잘 갖췄지만, 정보 구조는 아직 제품 과업보다 데이터 나열에 가깝다.

- 홈: “오늘 무엇을 하면 좋은지”보다 월간 운동일, 총 완등, 유형 분포가 먼저 온다.
- route finding: 입력 화면은 단순하고 이해 가능하지만, 결과 화면의 empty/recovery가 약하고 추천 이유/필터가 없다.
- logbook: heatmap은 좋지만 날짜 클릭 이후 기록 플로우가 영상 업로드 중심이며 session/log timeline 구조가 없다.
- survey: 질문 이유 copy가 추가되어 좋아졌지만, 단일 긴 폼이어서 onboarding rhythm은 아직 약하다.
- profile: 정보 수정과 체형 분석 관리가 섞여 있고, 성장/최근 성취/추천 준비 상태가 하나의 narrative로 묶이지 않는다.
- admin: heading/action/list는 존재하지만 검색, 필터, status, count, bulk/recoverable action이 없어 관리자 workflow density가 부족하다.

### UX Flow

현재 가장 큰 UX 리스크는 “비동기 작업의 완료 의미가 사용자 기대와 다르다”는 점이다.

- 체형 사진 업로드 성공은 파일 업로드 성공이지 추천 준비 완료가 아니다. 그런데 사용자는 “완료”를 보면 바로 route finding이 가능하다고 기대한다. `frontend/src/features/body-image-upload/model/use-body-image-upload.ts:23-28`, `frontend/src/widgets/survey/ui/body-analysis-upload-section.tsx:187-195`
- route finding 결과는 upload success 후 atom에 저장된 임시 결과라 새로고침/직접 진입/공유 URL UX가 약하다. `frontend/src/features/route-image-upload/model/use-upload-and-analyze.ts:10-18`, `frontend/src/widgets/route-finding/ui/wall-route-selection-page.tsx:17-20`
- logbook delete/inquiry 실패가 사용자에게 보이지 않는다. `frontend/src/widgets/logbook/ui/logbook-record-card.tsx`
- logbook upload/delete/inquiry invalidation이 broad해서 UX는 단순하지만, 화면이 커질수록 불필요한 refetch와 flicker가 생길 수 있다. `frontend/src/features/logbook-video-upload/model/use-upload-logbook-video.ts:10-14`, `frontend/src/features/logbook-record-actions/model/use-logbook-record-actions.ts`
- admin wall 등록 후 list invalidation과 route state가 아직 완전하지 않아 관리자가 “방금 등록한 것이 어디에 반영됐는지” 확신하기 어렵다. `frontend/src/features/admin-wall-management/model/use-register-wall.ts`, `frontend/src/widgets/admin-walls/ui/detail/admin-wall-detail-page.tsx:51-60`

### Copywriting

카피는 이번 개선으로 내부 용어가 줄어든 점이 좋다. 특히 “체형 임베딩값”을 “체형 분석 준비 완료”, “추천에 반영”으로 바꾼 것은 옳다.

하지만 아직 전체적으로는 기능 설명형 copy가 많고, 사용자의 다음 행동을 이끄는 copy가 약하다.

- `암장과 벽 사진을 입력하면 비슷한 체형의 클라이머가 완등한 영상을 찾아드려요.`는 route finding 가치 설명으로 좋다. `frontend/src/widgets/route-finding/ui/route-finding-page.tsx:5-11`
- `날짜를 눌러 새 등반 기록을 추가하세요.`는 명확하지만, 기록의 보상이나 빠른 행동 유도가 약하다. `frontend/src/widgets/logbook/ui/logbook-page.tsx:3-8`
- `암장과 영상을 선택하세요.`는 너무 건조하다. 운동 직후 사용자에게는 “오늘 오른 영상을 올리면 완등 여부와 문제 유형을 분석해요”처럼 결과 기대를 알려주는 편이 좋다. `frontend/src/widgets/logbook/ui/logbook-create-page.tsx:23-35`
- survey helper copy는 좋아졌지만 privacy reassurance가 더 필요하다. 키/몸무게/리치와 체형 사진은 민감 정보다.
- admin copy는 “API가 아직 없어 임시 화면” 같은 개발자 설명이 노출된다. 실제 제품 UI에서는 운영자에게 필요한 상태와 복구 행동으로 바꿔야 한다. `frontend/src/widgets/admin-walls/ui/detail/admin-wall-detail-page.tsx:162-168`

## Area Review

### Home

판정: 현재는 dashboard preview에 가깝고, Climingo의 home으로는 약하다.

가져갈 점:

- 월간 운동일/총 완등은 진행 상태를 빠르게 보여준다.
- 문제 유형 분포와 AI insight는 coaching 방향으로 확장 가능하다.
- bottom nav와 mobile shell은 사용자 앱에 맞다.

비판할 점:

- primary action이 없다. 오늘 추천 루트 보기, 최근 실패 복기, 새 기록 추가 중 하나가 가장 먼저 떠야 한다.
- 레이더 차트는 해석 비용이 큰데 action copy가 부족하다.
- AI insight가 `ANALYSIS`, `STRENGTH`, `FOCUS` tag 중심이라 coaching보다는 dashboard theater처럼 보인다.

개편 방향:

- 첫 화면을 “오늘의 다음 행동” 중심으로 바꾼다.
- 지표는 action을 보조하는 second layer로 낮춘다.
- 레이더는 유지하되 강점/보완점/추천 훈련 문장과 함께 사용한다.

### Route Finding

판정: 제품 핵심에 가장 가까운 화면이지만, 결과 지속성과 추천 설명이 부족하다.

가져갈 점:

- 암장 검색, 벽 사진 선택, TOP 선택 CTA의 흐름은 이해하기 쉽다.
- 체형 분석 gate copy와 retry state가 생긴 점은 좋다.
- 벽 이미지 기반 route 선택은 Climingo다운 차별점이다.

비판할 점:

- 결과 화면이 `searchResultAtom`에 의존해 refresh/deep link가 약하다.
- 추천 이유, 필터, 난이도, 홀드 색, 완등 여부 같은 scan affordance가 부족하다.
- upload/analyze 중 단계 설명은 아직 단순 modal에 가깝다.

개편 방향:

- upload 결과는 URL이 가진 result id 또는 wall id로 서버 query해야 한다.
- 결과 리스트는 이미지/grid만이 아니라 추천 이유, 난이도, 스타일, 영상 CTA를 함께 보여줘야 한다.
- 실패 시 “다시 촬영하기”, “다른 벽 선택”, “체형 분석 확인” 같은 복구 행동을 분리한다.

### Logbook

판정: heatmap은 좋지만 기록 UX는 제품 목표인 30초 기록과 거리가 있다.

가져갈 점:

- heatmap은 습관 형성과 누적 성취를 보여주는 강한 자산이다.
- 날짜 상세에서 영상 카드와 상태 badge를 보여주는 구조는 확장 가능하다.
- 삭제 확인을 BottomSheet로 처리한 방향은 mobile에 맞다.

비판할 점:

- create flow가 “암장 + 영상”만 묻기 때문에 세션 기록, 시도, 완등, 메모, 피로도 같은 등반 맥락이 빠진다.
- 기록 후 즉시 보상/피드백이 약하다.
- delete/inquiry 실패 copy가 없다.
- broad invalidation은 현재는 단순하지만 데이터가 많아지면 UX flicker와 비용이 커질 수 있다.

개편 방향:

- “오늘 등반 기록하기”를 30초 모바일 task로 재설계한다.
- 최근 암장, 최근 난이도, 최근 route, 빠른 tag chip을 제공한다.
- 영상 분석은 기록의 전부가 아니라 기록에 붙는 분석 layer로 낮춘다.

### Profile

판정: 개인정보 관리 화면으로는 동작하지만, Climingo profile로는 정체성과 성장감이 약하다.

가져갈 점:

- nickname/stat edit sheet 구조는 mobile에 맞다.
- API error fallback과 `-` 제거는 신뢰도를 높인다.
- 내부 용어를 사용자 언어로 바꾼 점은 좋다.

비판할 점:

- 키/몸무게/리치가 상단 핵심 정보로 크게 노출되어 privacy sensitivity 대비 목적 설명이 약하다.
- 체형 분석 업로드가 profile의 관리 섹션인지 핵심 CTA인지 hierarchy가 애매하다.
- 클라이밍 identity, 최근 성취, 추천 준비 상태, 성장 지표가 하나의 narrative로 묶이지 않는다.

개편 방향:

- 상단은 “클라이머 상태”를 보여준다. 예: 최근 등반, 주력 유형, 추천 준비도, 이번 달 rhythm.
- 민감 정보는 “추천 정확도 관리” 섹션으로 낮추고 privacy copy를 붙인다.
- 체형 분석은 upload complete와 analysis ready를 분리해 보여준다.

### Survey And Onboarding

판정: 질문 이유 copy는 좋아졌지만, 아직 onboarding experience라기보다 긴 설정 폼이다.

가져갈 점:

- 각 질문이 왜 필요한지 설명하는 방향은 옳다.
- 입력 컴포넌트의 aria 연결과 touch target이 개선되어 form foundation이 좋아졌다.
- 마지막 CTA가 명확하다.

비판할 점:

- 닉네임, 성별, 신체 정보, 체형 분석이 한 화면에 길게 이어져 onboarding rhythm이 약하다.
- 체형 사진은 민감한 입력인데 privacy reassurance가 아직 충분하지 않다.
- “시작하기” disabled 상태의 이유가 화면 끝까지 가야 명확해질 수 있다.

개편 방향:

- 3-5단계 step rhythm 또는 grouped card rhythm을 도입한다.
- 각 단계마다 “이 정보로 바로 좋아지는 것”을 짧게 보여준다.
- 마지막은 홈 이동보다 “추천 루트 보기” 또는 “첫 기록하기”로 행동 연결을 만든다.

### Admin

판정: 기능 관리 화면으로는 읽히지만, professional admin UX로는 부족하다.

가져갈 점:

- admin shell, heading/action 구조는 시작점으로 좋다.
- wall detail의 이미지 위 marker 선택은 실제 관리 과업과 잘 맞는다.
- route 등록 BottomSheet는 mobile admin에서도 사용 가능하다.

비판할 점:

- center list는 table/list/filter/status보다 일반 사용자용 `ListItem`에 가깝다.
- empty/error/loading state가 복구 action 없이 message만 보여준다. `frontend/src/widgets/admin-centers/ui/list/admin-center-list.tsx:20-30`, `frontend/src/widgets/admin-centers/ui/list/admin-center-list.tsx:51-57`
- delete dialog가 수동 dialog라 focus trap, ESC, labelledby, focus return이 보장되지 않는다. `frontend/src/widgets/admin-walls/ui/detail/admin-wall-detail-page.tsx:261-301`
- route marker가 작고 mouse/touch click에 강하게 의존한다. `frontend/src/widgets/admin-walls/ui/detail/admin-wall-detail-page.tsx:243-257`
- 화면에 개발 상황 설명이 직접 노출된다. `frontend/src/widgets/admin-walls/ui/detail/admin-wall-detail-page.tsx:162-168`

개편 방향:

- centers/walls는 table-like dense list, search, filter, status badge, count, updated time, action menu가 기본이다.
- destructive action은 `AlertDialog`로 통일한다.
- wall marker는 선택, 수정, 삭제, 좌표 확인, keyboard step move까지 고려한다.
- 임시/API 미연결 메시지는 운영자용 상태 메시지와 retry/report action으로 대체한다.

## Architecture Impact On UX

UI/UX 개편은 화면만 바꾸면 끝나지 않는다. 현재 몇몇 state/data 구조가 UX를 직접 제한한다.

- route finding 결과는 server state가 아니라 transient client atom이어서 안정적인 결과 화면을 만들기 어렵다.
- audit mock data가 `shared/api`에 있어 shared foundation과 domain fixture가 섞인다. `frontend/src/shared/api/ui-audit-http.ts`, `frontend/src/shared/api/http.ts`
- logbook mutation request function이 `features/logbook-record-actions/model`에 있어 API boundary와 hook state가 섞인다. `frontend/src/features/logbook-record-actions/model/use-logbook-record-actions.ts`
- body image upload UI가 profile/survey widget에 흩어져 있어 동일한 upload/analysis-ready UX를 재사용하기 어렵다. `frontend/src/widgets/profile/ui/profile-body-analysis-section.tsx`, `frontend/src/widgets/survey/ui/body-analysis-upload-section.tsx`
- admin wall detail은 local state와 static entity data에 의존해 실제 관리 workflow의 source of truth가 약하다. `frontend/src/widgets/admin-walls/ui/detail/admin-wall-detail-page.tsx:51-60`

## Priority Backlog

### P0

- Route finding result를 `searchResultAtom`이 아니라 서버 query 또는 result id 기반 query로 전환한다.
- Route finding result empty/error state에 “다시 벽 사진 업로드”, “암장 다시 선택” CTA를 넣는다.
- Body image upload 후 `upload complete`와 `analysis ready`를 분리하고, 자동 refetch/polling으로 준비 상태를 보여준다.
- Logbook delete/inquiry 실패를 `role="alert"` copy와 retry action으로 보여준다.
- Admin manual delete dialog를 Radix AlertDialog 기반 shared primitive로 교체한다.
- UI audit mock upload route는 multipart `ETag`를 반환해야 logbook video upload QA가 안정적이다.

### P1

- Home IA를 “오늘의 다음 행동” 중심으로 재구성한다.
- Logbook create를 30초 기록 flow로 재설계한다.
- Admin center/wall list를 dense list/table/filter/status 구조로 재설계한다.
- `Button` size별 min-height token을 추가해 touch target을 보장한다.
- `EmptyState`의 heading level을 호출자가 제어할 수 있게 한다.
- `SearchSelect` no-result를 live region/status로 알리고 keyboard path를 browser QA로 검증한다.
- `Input`/`Select` helper/error absolute layout을 재검토해 긴 copy와 모바일 겹침을 줄인다.
- Storybook에서 shared UI의 disabled, error, focus, long text, empty result, label-linked variants를 보강한다.

### P2

- Color token을 brand/action/warning/selected/data-viz/climbing-grade로 더 세분화한다.
- Home radar chart는 보조 시각화로 낮추고 bar/list/문장형 insight를 우선한다.
- Profile은 privacy-aware 추천 준비도와 성장 narrative 중심으로 재구성한다.
- Survey는 step rhythm 또는 section progress를 도입한다.
- Admin route marker는 44px target, selected state, coordinate editing, keyboard adjustment를 지원한다.
- Shared UI story copy는 Climingo domain copy와 neutral foundation copy를 분리한다.

## Final Direction

현재 UI는 버릴 상태가 아니다. foundation과 mobile shell, token 구조, product-specific core ideas는 가져가야 한다. 그러나 화면 설계는 아직 “카드를 예쁘게 정리한 기능 목록”에 머물러 있다.

다음 개편은 색상이나 radius를 먼저 바꾸는 일이 아니라, 화면별 primary task를 다시 쓰는 것부터 시작해야 한다.

- Home: 오늘 할 행동을 결정한다.
- Route Finding: 내게 맞는 루트를 빠르게 고르고 이유를 이해한다.
- Logbook: 운동 직후 30초 안에 기록하고 즉시 피드백을 받는다.
- Profile: 내 클라이밍 상태와 추천 준비도를 관리한다.
- Survey: 개인화에 필요한 최소 정보를 신뢰 있게 제공한다.
- Admin: 많은 데이터를 빠르게 찾고, 검수하고, 복구 가능하게 수정한다.

이 방향으로 IA를 다시 잡은 뒤, 지금 만든 shared UI foundation을 확장하면 현재 코드베이스를 버리지 않고도 Climingo다운 UI/UX로 갈 수 있다.
