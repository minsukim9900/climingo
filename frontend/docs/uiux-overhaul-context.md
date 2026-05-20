# UIUX Overhaul Context

이 문서는 Climingo 프론트엔드 전면 UI/UX 개편 시 에이전트와 개발자가 공유해야 할 장기 컨텍스트다. 단순히 Tailwind class를 바꾸는 작업이 아니라, 사용자가 모바일에서 빠르게 루트를 찾고, 기록하고, 다음 행동을 결정하도록 제품 경험을 재설계하는 것을 목표로 한다.

## Research Sources

권위 자료는 공식 문서, 연구 기반 UX 자료, 접근성 표준, 디자인 시스템 문서를 우선했다.

- Nielsen Norman Group, 10 Usability Heuristics: https://www.nngroup.com/articles/ten-usability-heuristics/
- Nielsen Norman Group, Complex Applications Heuristics: https://www.nngroup.com/articles/usability-heuristics-complex-applications/
- Nielsen Norman Group, Web Form Design: https://www.nngroup.com/articles/web-form-design
- Nielsen Norman Group, Mobile Input Checklist: https://www.nngroup.com/articles/mobile-input-checklist/
- Nielsen Norman Group, Dashboards and Preattentive Processing: https://www.nngroup.com/articles/dashboards-preattentive/
- Nielsen Norman Group, Proximity Principle: https://www.nngroup.com/articles/gestalt-proximity/
- Nielsen Norman Group, Visual Hierarchy: https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
- Nielsen Norman Group, Aesthetic-Usability Effect: https://www.nngroup.com/articles/aesthetic-usability-effect/
- Nielsen Norman Group, Cards Component: https://www.nngroup.com/articles/cards-component/
- Don Norman, Emotional Design: https://jnd.org/books/emotional-design-why-we-love-or-hate-everyday-things/
- Don Norman, Signifiers not Affordances: https://jnd.org/signifiers-not-affordances/
- Reber, Schwarz, Winkielman, Processing Fluency and Aesthetic Pleasure: https://papers.ssrn.com/sol3/papers.cfm?abstract_id=1295305
- Tuch et al., Visual Complexity and Prototypicality: https://www.sciencedirect.com/science/article/abs/pii/S1071581912001127
- Apple Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines
- Apple Human Interface Guidelines, Color: https://developer.apple.com/design/human-interface-guidelines/color
- Material Design, Bottom Navigation: https://m2.material.io/develop/android/components/bottom-navigation/
- Material Design, Cards: https://m1.material.io/components/cards.html
- Material Design, Lists: https://m1.material.io/components/lists.html
- Android Developers, Responsive Navigation: https://developer.android.com/develop/ui/views/layout/build-responsive-navigation
- GOV.UK Design System: https://gov.uk/design-system
- GOV.UK Typeface: https://design-system.service.gov.uk/styles/typeface/
- GOV.UK Type Scale: https://design-system.service.gov.uk/styles/type-scale/
- GOV.UK Layout: https://design-system.service.gov.uk/styles/layout/
- GOV.UK Spacing: https://design-system.service.gov.uk/styles/spacing/
- IBM Carbon Forms Pattern: https://carbondesignsystem.com/patterns/forms-pattern
- IBM Carbon Color: https://carbondesignsystem.com/elements/color/overview/
- Shopify Polaris Foundations: https://polaris.shopify.com/foundations
- Atlassian Color: https://atlassian.design/foundations/color
- W3C WAI Accessibility Principles: https://www.w3.org/WAI/fundamentals/accessibility-principles/
- WCAG 2.2 Quick Reference: https://www.w3.org/WAI/WCAG22/quickref/
- WCAG 2.2 Contrast Minimum: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- WAI-ARIA Authoring Practices Guide: https://www.w3.org/WAI/ARIA/apg/
- WAI-ARIA Keyboard Interface: https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/
- WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox
- Design Tokens Community Group Format Module: https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/
- Context7: `/tailwindlabs/tailwindcss.com`
- Context7: `/radix-ui/website`
- Context7: `/anomalyco/opencode`

## Product Direction

Climingo의 redesign 방향은 "예쁜 카드형 대시보드"가 아니라 다음 제품 과업을 빠르게 완수하게 하는 것이다.

- 루트 찾기: 암장, 벽, 난이도, 스타일, 추천 이유를 빠르게 이해하고 선택한다.
- 기록하기: 등반 직후 모바일에서 30초 안에 핵심 기록을 남긴다.
- 피드백 보기: 기록과 영상 분석 결과가 다음 훈련 행동으로 이어진다.
- 개인화하기: 설문과 프로필 정보가 즉시 추천 품질을 높인다는 점을 사용자가 이해한다.
- 관리하기: 관리자에게는 높은 정보 밀도, 검색/필터, 미리보기, 복구 가능한 작업 흐름을 제공한다.

## Visual Philosophy

좋은 UI는 단순히 "예쁜" 것이 아니라, 특정 과업과 맥락에 맞는 시각 언어를 선택한 이유를 설명할 수 있어야 한다. 모든 시각 선택은 다음 질문에 답해야 한다.

- 이 선택이 사용자의 주 과업을 더 빠르게 만드는가?
- 이 선택이 화면의 감정 목표와 맞는가?
- 이 선택이 지각적으로 자연스러운 grouping, hierarchy, focus를 만드는가?
- 이 선택이 인지 부담을 줄이는가?
- 이 선택이 접근성을 해치지 않는가?
- 이 선택을 semantic/component token으로 반복 가능하게 만들 수 있는가?

Climingo의 기본 personality는 화면 성격에 따라 달라져야 한다.

- 사용자 앱: energetic but calm, friendly but competent.
- route finding: rugged, exploratory, action-oriented.
- logbook: fast, rewarding, habit-forming.
- coaching/analytics: calm, credible, actionable.
- onboarding/profile: friendly, trustworthy, privacy-aware.
- admin: dense, professional, recoverable.

### Perception

- Proximity: 가까운 것은 관련 있다고 느낀다. label-input, route-title-grade-status, metric-value-change는 가까워야 한다.
- Similarity: 같은 색, 형태, 크기, weight는 같은 종류로 보인다. button, badge, filter chip, selected state는 일관된 treatment를 가져야 한다.
- Continuity: 눈은 선형 흐름을 따라간다. logbook timeline, training progression, stepper에는 continuity가 적합하다.
- Common region: 같은 border/background 안의 요소는 한 그룹으로 보인다. card, table row, selected area를 쓸 때의 근거다.
- Figure-ground: route marker, dialog, primary CTA는 배경과 충분히 분리되어야 한다.

### Cognition

- Processing fluency: 처리하기 쉬운 구조는 더 아름답고 신뢰 가능하게 느껴진다.
- Aesthetic-usability effect: 아름다운 UI는 작은 불편을 잠시 완화하지만, 심각한 task failure나 낮은 정보 품질은 가리지 못한다.
- Visual complexity vs prototypicality: 너무 복잡하면 피로하고, 너무 낯설면 학습 비용이 커진다. 익숙한 제품 구조 안에서 Climingo다운 차별점을 제한적으로 사용한다.

### Emotion

Don Norman의 emotional design 관점으로 화면을 본다.

- Visceral: 첫눈의 색, 형태, 질감, motion. 활기, 프리미엄, 차분함은 여기서 시작한다.
- Behavioral: 실제로 과업이 잘 되는가. 30초 기록, 빠른 필터, 복구 가능한 admin action이 여기에 해당한다.
- Reflective: 사용자가 자기 정체성과 연결하는가. "나는 성장하는 클라이머다", "기록이 쌓이고 있다", "코치가 나를 도와준다"는 의미를 만들어야 한다.

### Semiotics

시각 요소는 언어처럼 신호를 보낸다.

- 둥근 카드와 pastel surface는 friendly, casual, beginner-safe를 암시한다.
- compact table과 grid alignment는 professional, efficient, admin-ready를 암시한다.
- 강한 contrast와 restrained orange accent는 energetic, sport, challenge를 암시한다.
- soft neutral, blue/green, 낮은 saturation은 calm, clinical, coaching, analytics를 암시한다.

## Visual Decision Framework

UI 선택을 하기 전 아래 순서로 정당화한다.

1. Primary task: 이 화면에서 사용자가 끝내야 하는 일은 무엇인가?
2. Context: 모바일 한 손 사용, 운동 직후, admin desktop, 초보자, 숙련자 중 어떤 맥락인가?
3. Target emotion: energetic, calm, trustworthy, playful, premium, clinical, dense 중 무엇이 필요한가?
4. Perception rule: proximity, similarity, common region, figure-ground, scale, contrast 중 무엇으로 hierarchy를 만들 것인가?
5. Cognitive load: 정보량과 novelty가 과업을 방해하지 않는가?
6. Accessibility: contrast, focus-visible, text size, color-only signaling, touch target을 만족하는가?
7. Token mapping: primitive가 아니라 semantic/component token으로 표현되는가?
8. Validation: squint test, mobile viewport, keyboard path, real data stress case로 검증했는가?

## Visual Language Modes

### Rugged And Energetic

- 적합한 곳: route discovery, challenge CTA, achievement, selected route marker.
- 시각 언어: 높은 contrast, 제한된 orange accent, 강한 marker, 명확한 action shape.
- 주의: orange를 넓은 배경과 모든 badge에 반복하면 warning처럼 보이거나 hierarchy가 무너진다.

### Calm And Clinical

- 적합한 곳: coaching, analytics, profile data, injury/fatigue, body analysis.
- 시각 언어: neutral surface, restrained blue/green, 낮은 saturation, 읽기 쉬운 chart, 설명 중심 copy.
- 주의: clinical이 차갑거나 비난처럼 느껴지지 않도록 다음 행동을 함께 제안한다.

### Fast And Friendly

- 적합한 곳: logbook recording, mobile quick actions, empty state recovery.
- 시각 언어: 큰 touch target, recent choices, chips, compact summary, rewarding microcopy.
- 주의: friendly card가 반복되면 card soup가 되므로 list/timeline과 섞는다.

### Dense And Professional

- 적합한 곳: admin centers, walls, route management, upload review queues.
- 시각 언어: table/list, aligned columns, status badge, compact controls, clear destructive actions.
- 주의: 밀도는 낮은 접근성과 다르다. focus, target size, readable row height는 유지한다.

## Typography Semantics

- Sans-serif는 디지털 제품과 dense UI에서 prototypical하고 읽기 쉽다. Climingo의 body, controls, admin UI 기본값으로 적합하다.
- Serif는 인쇄, heritage, editorial, premium 맥락과 연결된다. 제한적인 hero/display role에는 가능하지만 route list, form, admin table에는 부적합할 수 있다.
- 큰 x-height는 모바일 작은 크기에서 더 잘 읽힌다.
- Bold weight는 attention signifier다. 남용하면 모든 정보가 중요해 보여 hierarchy가 사라진다.
- Leading과 paragraph spacing은 scan rhythm을 만든다.
- Desktop long-form content는 line length를 제한한다. GOV.UK는 약 75 characters 이하를 권장한다.
- Role-based type token을 유지한다: display, title, heading, body, label, caption, metric, admin-cell.

## Color Semantics

- 색은 brand, emotion, status, feedback, continuity를 동시에 전달한다.
- Brand orange는 energy, warmth, challenge, CTA에 적합하지만 warning과 혼동될 수 있다.
- Brand orange와 status warning orange는 semantic token으로 분리한다.
- High saturation color는 좁은 accent, CTA, selected state에 적합하고 넓은 surface에는 신중하게 쓴다.
- 색만으로 상태를 전달하지 않는다. text, icon, shape, label을 함께 사용한다.
- 일반 텍스트는 WCAG 4.5:1, large text는 3:1 contrast를 기준으로 검토한다.
- 필요한 semantic color role: brand/action, success, warning, danger, info, selected, focus, data-viz, climbing-grade.

## Cards Vs Lists Vs Tables

- Cards: 서로 성격이 다른 요약, 상세 진입점, media preview, mobile-friendly tap target에 적합하다.
- Lists: route, log, session처럼 같은 구조를 빠르게 scan하는 데이터에 적합하다.
- Tables: admin 비교, 정렬, 필터, bulk action, 상태 검수에 적합하다.
- Grids: 이미지 인식이 핵심인 wall/media browsing에 적합하다.
- 같은 흰 카드, 둥근 모서리, subtle shadow, padding이 반복되면 모든 것이 같은 중요도로 보인다.

## Core Principles

### Information Architecture

- 주요 IA는 사용자의 과업을 기준으로 잡는다: 찾기, 기록하기, 피드백 보기, 관리하기.
- 모바일 top-level navigation은 3~5개 destination으로 제한한다.
- 사용자 앱 IA와 관리자 IA를 분리한다.
- 홈은 모든 기능의 포털이 아니라 오늘 가장 중요한 행동 1~2개를 제안해야 한다.
- bottom nav는 앱 영역 전환에만 사용하고, tabs는 같은 영역 안의 보기 전환에만 사용한다.

### Visual Hierarchy

- 화면마다 primary action을 하나로 명확히 한다.
- 텍스트 크기, weight, whitespace, density, contrast로 읽는 순서를 만든다.
- 동질 데이터는 카드 그리드보다 리스트, 표, 캘린더, timeline을 먼저 검토한다.
- 카드는 상세 진입점이나 서로 성격이 다른 요약 블록일 때만 사용한다.
- 의미 없는 gradient, glassmorphism, glow, generic SaaS card soup를 피한다.

### Interaction Design

- 저장 중, 업로드 중, 분석 중, 추천 계산 중 상태를 즉시 보여준다.
- 긴 작업에는 spinner만 쓰지 말고 단계, 진행 상태, 예상 흐름을 설명한다.
- destructive action은 영향 범위와 복구 방법을 보여준다.
- 최근값, 기본값, 자동완성, template로 모바일 입력 부담을 줄인다.
- 초보자는 명시적 안내, 숙련자는 빠른 반복 행동을 지원한다.

### Accessibility

- WCAG 원칙인 인지 가능, 조작 가능, 이해 가능, 견고함을 기본 품질 기준으로 삼는다.
- 색만으로 난이도, 성공/실패, 선택 상태를 전달하지 않는다.
- 모든 interactive control은 keyboard로 접근 가능해야 한다.
- focus-visible 상태는 제거하지 않고 명확하게 디자인한다.
- Dialog, Sheet, Select, Combobox, Accordion은 Radix primitive 또는 WAI-ARIA APG 패턴을 우선한다.
- 모바일 touch target은 가능하면 44~48px 이상으로 유지한다.

### Forms

- 온보딩과 폼은 지금 추천이나 기록에 바로 쓰는 정보만 먼저 묻는다.
- 모바일 폼은 단일 컬럼과 top-aligned label을 기본으로 한다.
- placeholder를 label 대체로 쓰지 않는다.
- 입력 형식 요구사항과 오류 해결 방법을 입력 전 또는 입력 즉시 알려준다.
- 오류가 발생해도 사용자가 입력한 값을 보존한다.
- reset/clear 버튼은 실수 위험이 크므로 신중하게 사용한다.

### Data Visualization

- 차트는 행동 가능한 질문에 답해야 한다.
- 정량 비교는 bar, line, calendar heatmap처럼 길이와 위치를 활용하는 표현을 우선한다.
- donut, gauge, radar, 3D chart는 해석 비용이 크므로 명확한 이유가 있을 때만 사용한다.
- 색상은 보조 신호로 쓰고, 값과 라벨을 함께 제공한다.
- 로그북 지표는 "다음에 무엇을 할지"로 이어져야 한다.

### Admin Workflows

- 관리자 화면은 사용자 앱보다 높은 정보 밀도와 빠른 복구성을 요구한다.
- 목록은 검색, 필터, 정렬, 상태 배지, 일괄 작업을 고려한다.
- route/wall 편집은 미리보기, validation, 변경 확인이 중요하다.
- 삭제보다 archive, 비활성화, undo 가능한 흐름을 먼저 검토한다.

## Climingo Area Guidance

### Home

- 홈은 월간 요약 카드 나열보다 오늘의 등반 리듬, 최근 성취, 다음 추천 행동을 중심으로 재구성한다.
- AI 인사이트는 "추천 이유"와 "바로 할 수 있는 훈련"을 분리해서 보여준다.
- 레이더 차트는 보조 표현으로만 사용하고, 강점/보완점/최근 변화를 문장형 인사이트와 결합한다.

### Route Finding

- 루트 목록은 scannable list, filter chips, 벽/이미지 기반 시각화의 조합이 적합하다.
- 핵심 필터는 암장, 벽, 난이도, 홀드 색, 스타일, 완등 여부, 추천 대상이다.
- 추천 루트에는 추천 이유를 보여준다.
- 검색/자동완성은 WAI-ARIA combobox 패턴을 따른다.
- TOP 선택은 가능하면 벽 이미지 위 marker 기반 인터랙션으로 직관성을 높인다.

### Logbook

- 기록 플로우는 모바일에서 30초 안에 완료할 수 있어야 한다.
- 세션 단위 구조를 우선한다: 날짜, 암장, 시도, 완등, 메모, 피로도.
- 빠른 선택 UI를 사용한다: 최근 암장, 최근 난이도, 최근 루트, tag chips.
- 기록 후 즉시 피드백을 제공한다: 완등 수, 최고 난이도, 볼륨 변화, 취약 유형.
- heatmap은 Climingo의 고유한 강점으로 유지하되, 해석 가능한 요약과 함께 둔다.

### Survey And Onboarding

- 첫 온보딩은 3~5단계 이내로 유지한다.
- 질문은 즉시 개인화에 쓰이는 것만 묻는다.
- 각 질문은 "왜 필요한지"를 사용자 언어로 설명한다.
- 마지막은 추천 루트 보기 또는 첫 세션 기록하기로 끝나야 한다.
- 긴 설명 투어보다 인터페이스 자체가 이해 가능해야 한다.

### Profile

- 프로필은 개인정보 페이지가 아니라 클라이밍 정체성과 진행 상태를 보여주는 공간이다.
- 로딩 값과 빈 값을 구분한다. `-`만 보여주는 방식은 지양한다.
- 키, 몸무게, 리치 등 민감하거나 개인적인 정보는 목적과 privacy copy를 명확히 한다.
- "체형 임베딩값" 같은 내부 용어는 "분석 준비 완료", "분석 반영 중" 같은 사용자 언어로 바꾼다.
- 체형 분석 업로드는 프로필의 주 기능처럼 과하게 강조하지 말고 관리 섹션으로 낮춘다.

### Admin Centers And Walls

- 관리자 목록의 empty/error/loading 상태는 복구 행동을 포함해야 한다.
- "새 암장" 같은 핵심 CTA가 disabled인 상태로 남아 있으면 workflow 신뢰를 해친다.
- 긴 제목과 action이 모바일에서 충돌하지 않도록 heading layout을 설계한다.
- 벽 상세의 TOP 위치 선택은 mouse/touch만 의존하지 말고 keyboard와 좌표 확인 흐름을 고려한다.
- 수동 dialog 대신 Radix 기반 Dialog/AlertDialog 패턴으로 focus trap, ESC, aria-labelledby를 보장한다.
- 대량 이미지 업로드는 파일명 리스트보다 thumbnail grid, 상태, 실패 재시도 affordance가 필요하다.

## Current Design Risks Found From Code

- `rounded-3xl`, 흰 surface, subtle shadow, padding 조합이 여러 영역에 반복되어 card soup 위험이 크다.
- 일부 화면은 primary action보다 카드/통계가 먼저 보여 행동 방향이 약하다.
- `rounded-*`, `p-*`, `gap-*`, `size-*`, arbitrary value가 아직 많이 남아 있어 token hierarchy와 실제 사용이 완전히 맞지 않는다.
- `Button`, `BottomNav`, `ListItem`, upload label, image selection button 등은 focus-visible 상태를 더 명확히 검토해야 한다.
- `Input`/`Select` helper와 error message가 absolute layout으로 처리되어 겹침과 스크롤 문제가 생길 수 있다.
- 관리자 영역에 수동 dialog와 disabled CTA가 있어 접근성과 workflow 신뢰 리스크가 있다.
- 빈 상태와 오류 상태가 단순 텍스트 박스로 반복되어 다음 행동이 부족하다.

## Visual Anti-patterns

- Pretty but inappropriate UI: 과업 맥락과 맞지 않는 미학은 좋은 UI가 아니다. Admin에 과한 hero/card layout, 운동 직후 기록 화면에 긴 editorial layout을 쓰지 않는다.
- Generic AI-looking UI: 의미 없는 pastel blob, glass card, purple-blue gradient, glow를 제품 맥락 없이 쓰지 않는다.
- Glassmorphism misuse: 내용이 많거나 사진 위 contrast가 중요한 화면에서는 흐림과 투명도가 readability를 해친다.
- Excessive minimalism: affordance, label, boundary를 숨겨서 사용자가 무엇을 눌러야 하는지 모르게 만들지 않는다.
- Excessive skeuomorphism: climbing texture, chalk, rock motif를 장식으로 과하게 쓰면 정보와 경쟁한다.
- Dashboard theater: donut, gauge, radar, decorative chart가 행동 가능한 질문에 답하지 않으면 제거한다.
- Brand color flooding: orange를 모든 surface와 badge에 반복하면 CTA와 warning이 구분되지 않는다.

## Design System Direction

보존할 것:

- Tailwind CSS v4 `@theme static` 기반 token 구조.
- primitive, semantic, component token 계층.
- `shared/ui` 기반 공통 UI와 Storybook 문서화 흐름.
- role-based typography token 방향.

재설계할 것:

- brand palette와 semantic color mapping.
- surface hierarchy: canvas, section, card, featured, media, inverse.
- CTA hierarchy: primary, secondary, tertiary, destructive, quiet.
- focus, selected, pressed, disabled 상태 token.
- upload/dropzone state token.
- data visualization color token.
- climbing level/problem type token.
- typography scale, weight, leading, tracking.
- card/elevation/radius/spacing scale.
- visual language mode token: energetic, calm, dense/admin 같은 화면 성격별 surface/accent/density mapping.
- typography role token: metric, admin-cell, hero-display, coach-copy 같은 실제 제품 role.

공통 컴포넌트 후보:

- `EmptyState`: empty/error/retry/action을 포함한 상태 메시지.
- `PageHeader`: eyebrow, title, description, action의 responsive layout.
- `MetricCard`: 수치, 변화량, 설명, skeleton/empty 구분.
- `UploadDropzone`: idle, drag, uploading, disabled, error, success 상태.
- `AlertDialog`: destructive action 전용 Radix wrapper.
- `FilterChips` 또는 `SegmentedFilter`: route/logbook 필터.

## Implementation Constraints

- `app`은 route entry와 서버 조립만 담당한다.
- page UI는 `widgets/*/ui/*-page.tsx`에 둔다.
- 사용자 행동, mutation, form submission은 `features/*`에 둔다.
- 도메인 표시와 query option은 `entities/*`에 둔다.
- 공통 UI와 비즈니스 의미 없는 utility만 `shared/*`에 둔다.
- 기본은 Server Component이며, 이벤트/브라우저 API/Jotai가 필요한 최소 단위에만 `use client`를 둔다.
- slice 외부 import는 public API를 사용한다.
- primitive token 직접 사용보다 semantic/component token을 우선한다.
- shared UI 변경 시 Storybook story를 갱신한다.

## Redesign Checklist

### Before Coding

- 화면의 primary task를 한 문장으로 썼는가?
- primary action이 하나로 명확한가?
- empty, loading, error, disabled 상태를 설계했는가?
- 모바일 360px, 390px, 480px에서 주요 CTA와 nav가 안전한가?
- 카드가 정말 필요한가, 리스트나 timeline이 더 적합하지 않은가?
- 새 token이 semantic/component layer에 필요한가?

### During Coding

- 기존 `shared/ui`를 먼저 검토했는가?
- raw hex, arbitrary spacing, primitive token 직접 사용을 피했는가?
- focus-visible, aria label, keyboard path를 구현했는가?
- 긴 작업의 pending state와 실패 복구를 구현했는가?
- JSX에 복잡한 조건과 이벤트 구현을 숨기지 않았는가?
- FSD 의존성 방향을 지켰는가?

### Browser Validation

- 모바일 bottom nav, app bar, scroll area, CTA가 safe area와 겹치지 않는가?
- keyboard tab order와 focus-visible이 명확한가?
- Dialog/Sheet가 focus trap, ESC, outside click, focus return을 만족하는가?
- 업로드 flow에서 파일 선택, 대량 파일, 실패, 재시도 상태가 깨지지 않는가?
- Logbook heatmap과 route selection이 작은 화면에서 touch target을 유지하는가?
- admin heading/action이 긴 이름과 모바일 폭에서 overflow되지 않는가?

## Candidate External Skills And Agents

아래 후보는 외부 리서치에서 발견했지만 아직 설치하지 않았다. 전역 또는 프로젝트 opencode 설정을 수정하기 전 사용자 승인이 필요하다.

- Vercel Web Interface Guidelines: https://github.com/vercel-labs/web-interface-guidelines
  - 접근성, focus, forms, animation, typography, navigation, touch, safe-area, hydration checklist가 강하다.
  - 추천: `web-interface-reviewer` skill 또는 reviewer subagent로 추가 후보.
- Effective UI Design Skill: https://github.com/sebastian-software/effective-ui-design-skill
  - WCAG, OKLCH, 8pt grid, fluid typography, forms, Core Web Vitals 중심.
  - 추천: 기술적 UI 품질 skill로 추가 후보.
- Design System Patterns Skill: https://github.com/wshobson/agents/blob/main/plugins/ui-design/skills/design-system-patterns/SKILL.md
  - primitive/semantic/component token hierarchy와 component architecture에 도움.
  - 추천: 현재 Tailwind v4 token workflow 보강 후보.
- Accessibility fixing skill: https://github.com/sickn33/antigravity-awesome-skills/blob/main/skills/fixing-accessibility/SKILL.md
  - accessible name, keyboard, focus, dialog, forms, aria-live, contrast 점검에 특화.
  - 추천: `accessibility-reviewer` subagent 또는 skill 후보.
- Mobile UX core skill: https://github.com/HoangNguyen0403/agent-skills-standard/blob/develop/skills/common/common-mobile-ux-core/SKILL.md
  - touch target, safe area, mobile keyboard, no hover dependency를 다룬다.
  - 추천: 모바일 검증 체크리스트 일부 흡수 후보.

승인 전 원칙:

- 라이선스와 출처를 확인한다.
- 그대로 vendoring할지, 핵심 규칙만 재작성할지 결정한다.
- 전역 `~/.config/opencode`에 둘지, 프로젝트 `.opencode`에 둘지 결정한다.
- opencode 설정 변경 후에는 새 세션 또는 재시작이 필요하다.
