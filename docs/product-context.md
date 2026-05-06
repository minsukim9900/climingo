# Product Context

이 문서는 Climbingo 프로젝트의 제품/도메인 맥락을 저장하기 위한 공유 컨텍스트다. UI/UX, API, 데이터 모델, 기능 우선순위를 판단할 때 먼저 참고한다.

## Sources

- 기능명세서: Google Sheets `A402` 문서. 2026-05-04 기준 공개 보기 일부를 확인했다.
- ERDCloud: 사용자가 전달한 TypeScript interface export와 도메인 설명을 기준으로 정리했다.
- Notion: 현재 접근 권한이 없어 아직 반영하지 않았다.

## Product Summary

Climbingo는 클라이밍 사용자가 자신의 등반 영상을 기록하고, AI 분석을 통해 문제/성공 여부를 자동 분류하며, 자신의 체형과 유사한 다른 사용자의 완등 영상을 참고해 루트 파인딩을 돕는 모바일 우선 서비스다.

핵심 가치는 아래 세 가지다.

- 등반 기록 자동화: 사용자는 암장, 날짜, 영상을 업로드하고 문제 식별/성공 여부 판단은 AI가 처리한다.
- 체형 기반 루트 파인딩: 사용자는 벽 사진으로 문제를 선택하고, 자신과 체형이 유사한 사용자의 성공 영상을 추천받는다.
- 성장 피드백: 등반 기록을 문제 유형별 통계로 집계하고, 향후 LLM 피드백을 제공한다.

## Actors

| Actor      | Role                                                                |
| ---------- | ------------------------------------------------------------------- |
| Guest      | Google OAuth 로그인 전 사용자                                       |
| User       | 온보딩을 완료하고 등반 기록/루트 파인딩/통계를 사용하는 일반 사용자 |
| Admin      | 암장, 벽, 문제, 문제 유형, 재검토를 관리하는 운영자                 |
| AI/FastAPI | 체형 임베딩, 벽/문제 임베딩, 영상 자동 분류를 수행하는 내부 시스템  |

## User Journeys

### Auth And Onboarding

1. 사용자는 splash 진입 후 2초 내 로그인 또는 메인 화면으로 이동한다.
2. Google OAuth로 로그인한다.
3. Access Token과 Refresh Token은 쿠키로 발급된다.
4. 최초 로그인 사용자는 설문조사를 통해 닉네임, 성별, 키, 몸무게, 팔길이를 등록한다.
5. 팔길이를 모르면 키로 대체할 수 있다.
6. 사용자가 전신 사진을 업로드하면 서버는 NLF 모델로 SMPL 체형 파라미터 beta를 추출하고 `users.body_embedding`에 저장한다.
7. 온보딩 전신 사진 원본은 임베딩 추출 직후 폐기된다. S3나 DB에 저장하지 않는 것이 기능명세서 기준이다.

### Climbing Video Upload And Logbook

1. 사용자는 클라이밍 기록 생성을 위해 암장, 운동 날짜, 영상 파일 메타데이터를 전달한다.
2. 클라이언트는 어느 벽/문제인지는 입력하지 않는다.
3. 서버는 `user_problem` row를 `IN_PROGRESS`로 생성하고 S3 multipart presigned URL을 발급한다.
4. 클라이언트는 S3에 직접 part 단위로 영상을 업로드한다.
5. 업로드 완료 후 클라이언트는 complete endpoint를 호출한다.
6. 서버는 multipart upload를 결합하고 `user_problem.video_url` 또는 object key를 기록한다.
7. 응답 직후 백그라운드 AI 자동 분류가 트리거된다.
8. 사용자는 `GET /user-problems/{userProblemId}`를 polling해 진행 상태와 결과를 확인한다.
9. AI가 문제와 성공 여부를 확정하면 `SUCCESS` 또는 `FAIL`로 바뀐다.
10. `SUCCESS`는 통계에 반영된다.
11. `FAIL`은 24시간 후 자동 삭제 대상이며, 사용자가 재검토 요청을 하면 삭제 대상에서 제외된다.

### AI Classification

영상 자동 분류는 아래 흐름을 따른다.

1. 영상 frame을 샘플링한다.
2. 전역 wall embedding matching으로 벽을 식별한다.
3. 해당 벽의 problem/top embedding 후보를 로드한다.
4. YOLO/SAM으로 hold를 검출한다.
5. sticker 인식과 visual hold matching을 수행한다.
6. MediaPipe로 hand를 추적한다.
7. top hold 위 3초 정지를 기준으로 SUCCESS/FAIL을 판별한다.
8. 내부 endpoint 예: `POST /ai/user-problems/{userProblemId}/classify`.

### Route Finding

1. 사용자는 막힌 벽의 사진을 촬영하거나 업로드한다.
2. 서버는 등록된 `wall_image` embedding과 cosine similarity를 비교한다.
3. 임계값 이상이면 단일 wall과 problem 목록을 반환한다.
4. 임계값 미만이면 여러 후보 wall을 반환하고 사용자 확인 UI가 필요하다.
5. wall 이미지 위에 등록된 problem top marker가 오버레이로 표시된다.
6. 사용자는 풀고 싶은 문제의 top marker를 탭해 `problemId`를 확정한다.
7. 서버는 해당 problem을 성공한 `user_problem` 중 요청 사용자와 업로더의 `users.body_embedding` cosine distance가 가까운 Top K 영상을 반환한다.
8. 사용자는 추천 영상 목록에서 원하는 영상을 선택해 재생한다.
9. 검색용 벽 사진은 처리 후 즉시 폐기한다.

### Statistics And Feedback

1. `user_problem.status`가 `SUCCESS`로 변경될 때마다 통계에 반영된다.
2. `UserProblemTypeCount`는 사용자, 문제 유형, 날짜별 성공 count를 저장한다.
3. 기능명세서에는 문제 유형별 점수 차트, 총 해결 문제 수, 유형별 성공 문제 수 조회가 있다.
4. 통계 기반 LLM 피드백은 사용자의 최근 기록과 문제 유형 분포를 바탕으로 친근한 추천 메시지를 제공하는 방향이다.

### Admin Management

관리자 기능도 ERD에 포함되어 있다. 일반 사용자용 frontend에서 바로 구현할 범위는 아니다.

1. 관리자는 `ClimbingCenter`에 암장을 등록한다. 예: 더클라임 강남, 더클라임 사당.
2. 관리자는 암장 내 여러 `ClimbingCenterWall`을 등록한다.
3. 하나의 wall은 여러 각도의 `ClimbingCenterWallImage`를 가진다.
4. wall image는 좌에서 우까지 여러 시선에서 촬영한 벽 이미지이며 embedding이 저장된다.
5. 하나의 wall은 여러 `Problem`을 가진다.
6. Problem은 level, top 좌표, type mapping을 가진다.
7. Problem 전체 사진은 하나라는 개념이지만, 감지 정확도를 위해 여러 각도의 top hold image/embedding을 `ProblemTopEmbedding`으로 저장한다.
8. 관리자는 AI 실패 판정에 대한 사용자 재검토 요청을 승인/거절하고, 결과를 FCM으로 알린다.

## Admin Screens Outside Allowed Section

아래 화면들은 Figma Allowed Section 또는 일반 사용자 앱 화면과 별도로 필요한 관리자 백오피스 화면이다. route finding, logbook AI 분류, 통계가 제대로 동작하려면 관리자 데이터 등록 플로우가 선행되어야 한다.

### Admin IA

| Route example                            | Screen                             | Priority | Purpose                                                                        |
| ---------------------------------------- | ---------------------------------- | -------- | ------------------------------------------------------------------------------ |
| `/admin`                                 | 관리자 대시보드                    | P2       | 등록 현황, 임베딩 실패, 재검토 대기 건수를 요약한다.                           |
| `/admin/centers`                         | 암장 목록                          | P0       | 등록된 `ClimbingCenter`를 조회하고 새 암장 등록으로 진입한다.                  |
| `/admin/centers/new`                     | 암장 등록                          | P0       | 더클라임 강남/사당 같은 암장 이름을 등록한다.                                  |
| `/admin/centers/[centerId]`              | 암장 상세/벽 목록                  | P0       | 특정 암장의 `ClimbingCenterWall` 목록과 등록 상태를 확인한다.                  |
| `/admin/centers/[centerId]/walls/new`    | 벽 등록 시작                       | P0       | 암장에 새 wall row를 생성하고 다각도 벽 사진 업로드를 시작한다.                |
| `/admin/walls/[wallId]/images`           | 벽 다각도 이미지 업로드/완료       | P0       | 1~10장 벽 사진을 S3에 업로드하고 embedding 생성을 완료한다.                    |
| `/admin/walls/[wallId]`                  | 벽 상세/문제 목록                  | P0       | wall 이미지, 기본 이미지, 등록된 problem 목록, top marker 상태를 확인한다.     |
| `/admin/walls/[wallId]/problems/new`     | 문제 등록 시작                     | P0       | 난이도, 문제 유형, top 좌표를 입력하고 problem row를 생성한다.                 |
| `/admin/problems/[problemId]/top-images` | top hold 다각도 이미지 업로드/완료 | P0       | top hold 사진 여러 장을 S3에 업로드하고 `ProblemTopEmbedding` 생성을 완료한다. |
| `/admin/problem-types`                   | 문제 유형 관리                     | P1       | Dyno, Dead Point, Pinchy, Pocket, Sloper 등 `ProblemType` 마스터를 관리한다.   |
| `/admin/reviews`                         | 영상 재검토 큐                     | P0       | 사용자가 재검토 요청한 `UserProblem`을 승인/거절한다.                          |
| `/admin/reviews/[userProblemId]`         | 영상 재검토 상세                   | P0       | 영상, 판별 결과, problem 후보, 성공/실패 처리 action을 제공한다.               |
| `/admin/users`                           | 사용자 조회                        | P2       | 사용자 role, profile, 기록 상태를 조회한다. 운영/CS 필요 시 구현한다.          |

### Admin Dashboard

- 목적: 운영자가 오늘 처리해야 할 작업을 빠르게 파악한다.
- 주요 카드: 암장 수, wall 수, problem 수, embedding 생성 실패/대기 수, 재검토 요청 수.
- MVP 필수는 아니지만 관리 기능이 많아지면 진입 화면으로 필요하다.

### Climbing Center Management

- 대상 엔티티: `ClimbingCenter`.
- 필요한 화면: 암장 목록, 암장 등록, 암장 상세.
- 핵심 입력: `name`.
- 사용자 앱 의존성: logbook 영상 업로드에서 사용자가 암장을 선택해야 하므로 암장 데이터가 필요하다.
- 확인 필요: 암장 수정/삭제 endpoint가 MVP에 포함되는지 아직 명세에 명확하지 않다.

### Wall Management

- 대상 엔티티: `ClimbingCenterWall`, `ClimbingCenterWallImage`.
- 필요한 화면: 암장 상세의 wall 목록, wall 등록 시작, 다각도 벽 이미지 업로드, wall 상세.
- 기능명세서 endpoint: `POST /walls/init`, `PUT {presignedUrl}`, `POST /walls/{wallId}/complete`, internal `POST /ai/walls/{wallId}/embeddings`.
- 핵심 입력: climbing center, 등록할 사진 개수 1~10, 다각도 벽 사진 파일들.
- UI 요구: 업로드 진행률, 각 이미지 preview, 대표/default 이미지 표시, embedding 생성 중/완료/실패 상태.
- 사용자 앱 의존성: route finding의 `POST /walls/search-by-image`는 등록된 wall image embedding을 기반으로 동작한다.

### Problem Management

- 대상 엔티티: `Problem`, `ProblemTopEmbedding`, `ProblemType`, `ProblemTypeMapping`.
- 필요한 화면: wall 상세의 problem 목록, problem 등록 시작, top hold 이미지 업로드/완료, problem 상세.
- 기능명세서 endpoint: `POST /walls/{wallId}/problems/init`, `PUT {presignedUrl}`, `POST /walls/{wallId}/problems/{problemId}/complete`, internal `POST /ai/problems/{problemId}/embeddings`.
- 핵심 입력: wall, 난이도 `level` 1~12, 문제 유형 복수 선택, top hold 좌표, top hold 다각도 사진 개수와 파일들, 대표 이미지 여부.
- UI 요구: wall 이미지 위 top marker 지정 UI, 좌표 preview, multi-select problem type, top hold 사진 preview, embedding 생성 상태.
- 사용자 앱 의존성: 영상 자동 분류와 route finding의 problem 선택/유사 영상 추천은 등록된 problem/top embedding에 의존한다.

### Problem Type Management

- 대상 엔티티: `ProblemType`, `ProblemTypeMapping`.
- 필요한 화면: 문제 유형 목록, 유형 등록/수정.
- 예시 유형: Dyno, Dead Point, Pinchy, Pocket, Sloper.
- 사용자 앱 의존성: `UserProblemTypeCount` 통계 차트와 LLM 피드백은 problem type mapping을 기반으로 한다.
- 확인 필요: 문제 유형 마스터를 UI에서 직접 관리할지, seed/admin API로만 관리할지 아직 명세에 명확하지 않다.

### Video Review Management

- 대상 엔티티: `UserProblem`, `Users`, `Problem`.
- 필요한 화면: 재검토 요청 목록, 재검토 상세.
- 기능명세서 요구: 실패로 판별된 영상에 대해 사용자가 재검토를 요청하면 관리자가 성공/실패를 판별한다.
- 상세 화면에 필요한 정보: 사용자, 업로드 날짜, 영상 플레이어, AI 판별 status, review status, 매칭된 wall/problem 후보, 문제 난이도/유형, approve/reject action.
- 승인 처리: `status=SUCCESS`로 변경하고 유형별 통계에 반영한다.
- 거절 처리: `status=FAIL` 유지 또는 실패 확정 후 영상 삭제 정책을 따른다.
- 알림: 처리 결과는 FCM으로 사용자에게 전달된다.

### Admin MVP Boundary

관리자 MVP에서 가장 먼저 필요한 화면은 아래 순서다.

1. 암장 목록/등록.
2. 암장 상세의 wall 목록.
3. wall 등록과 다각도 벽 사진 업로드/embedding 완료.
4. wall 상세의 problem 목록.
5. problem 등록과 top hold 사진 업로드/embedding 완료.
6. 문제 유형 선택 또는 관리.
7. 영상 재검토 큐와 상세 처리.

사용자 조회, 관리자 대시보드, 수정/삭제/감사 로그는 운영 편의 기능이므로 사용자 핵심 플로우가 막히지 않는다면 후순위다.

## Domain Model

### User Domain

| Entity                 | Meaning                          | Important fields                                                                                      |
| ---------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `Users`                | 일반 사용자/관리자 계정          | `provider_id`, `email`, `nickname`, `gender`, `height`, `weight`, `reach`, `body_embedding`, `role`   |
| `UserDevice`           | FCM 알림 대상 기기               | `user_id`, `fcm_token`                                                                                |
| `UserProblem`          | 사용자가 업로드한 등반 영상/기록 | `user_id`, `problem_id`, `status`, `completed_date`, `video_object_key`, `video_url`, `review_status` |
| `UserProblemTypeCount` | 사용자별 문제 유형 통계          | `user_id`, `problem_type_id`, `solved_date`, `solved_count`                                           |

`Users.body_object_key`는 ERD에 nullable로 존재하지만, 기능명세서에는 온보딩 전신 사진 원본을 저장하지 않는다고 되어 있다. 이 차이는 추후 백엔드/기획 확인이 필요하다.

### Climbing Center Domain

| Entity                    | Meaning                        | Important fields                                                           |
| ------------------------- | ------------------------------ | -------------------------------------------------------------------------- |
| `ClimbingCenter`          | 암장                           | `name`                                                                     |
| `ClimbingCenterWall`      | 암장 내 벽 또는 섹터 단위      | `climbing_center_id`                                                       |
| `ClimbingCenterWallImage` | 벽의 다각도 이미지와 embedding | `wall_image_object_key`, `wall_image_url`, `image_embedding`, `is_default` |

`ClimbingCenterWall`은 클라이밍에서 여러 문제가 붙어있는 하나의 벽, 섹터, 또는 섹터보다 작은 단위다.

### Problem Domain

| Entity                | Meaning                                   | Important fields                                                       |
| --------------------- | ----------------------------------------- | ---------------------------------------------------------------------- |
| `Problem`             | 하나의 클라이밍 문제                      | `climbing_center_wall_id`, `top_x`, `top_y`, `level`                   |
| `ProblemTopEmbedding` | 문제 top hold의 다각도 이미지와 embedding | `problem_id`, `top_image_object_key`, `top_image_url`, `top_embedding` |
| `ProblemType`         | 문제 유형 마스터                          | `name`                                                                 |
| `ProblemTypeMapping`  | Problem과 ProblemType의 N:M mapping       | `problem_id`, `problem_type_id`                                        |

문제 유형 예시는 Dyno, Dead Point, Pincy, Pocket, Slopey 등이다. 하나의 Problem은 여러 ProblemType을 가질 수 있다.

## Relationships

```text
ClimbingCenter 1:N ClimbingCenterWall
ClimbingCenterWall 1:N ClimbingCenterWallImage
ClimbingCenterWall 1:N Problem
Problem 1:N ProblemTopEmbedding
Problem N:M ProblemType through ProblemTypeMapping
Users 1:N UserProblem
Problem 1:N UserProblem
Users 1:N UserProblemTypeCount
ProblemType 1:N UserProblemTypeCount
Users 1:N UserDevice
```

## Important API Flows From Functional Spec

| Flow                   | Endpoint notes                                                                                            |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| Body photo embedding   | `POST /users/me/body-photo`, internal `POST /ai/users/{userId}/body-embedding`                            |
| Video upload URL       | `POST /videos/upload-url`                                                                                 |
| S3 multipart upload    | `PUT {presignedUploadUrl}`                                                                                |
| Video upload complete  | `POST /videos/uploads/{userProblemId}/complete`                                                           |
| AI classify            | internal `POST /ai/user-problems/{userProblemId}/classify`                                                |
| Poll user problem      | `GET /user-problems/{userProblemId}`                                                                      |
| Wall search by image   | `POST /walls/search-by-image`                                                                             |
| Similar videos         | `GET /problems/{problemId}/similar-videos`                                                                |
| Admin wall init        | `POST /walls/init`                                                                                        |
| Admin wall complete    | `POST /walls/{wallId}/complete`, internal `POST /ai/walls/{wallId}/embeddings`                            |
| Admin problem init     | `POST /walls/{wallId}/problems/init`                                                                      |
| Admin problem complete | `POST /walls/{wallId}/problems/{problemId}/complete`, internal `POST /ai/problems/{problemId}/embeddings` |

## UI/UX Implications

### Navigation And IA

- Main user-facing product areas are likely `route finding`, `logbook`, `statistics/feedback`, and `profile`.
- Current `BottomNav` labels should be checked against the product IA. If `/` is route finding, `홈` may be misleading.
- `발견` is ambiguous. It may map to route finding, similar videos, or community discovery, but that is not yet clear from the current context.
- Internal work screens should prioritize task context and actions over brand-only headers.

### Route Finding Screen

- This screen is not the same as climbing video upload for the logbook.
- User uploads or captures a wall photo, not a climbing video.
- The result should be wall matching, candidate confirmation when ambiguous, top marker overlay, problem selection, then similar successful videos.
- Text like “클라이밍 영상을 업로드” is probably wrong for route finding and should be replaced with wall/photo search language.
- Recommended primary copy: “벽 사진을 올리고 풀고 싶은 문제를 선택하세요” or similar.

### Logbook Create Screen

- This screen is for climbing video upload.
- User inputs climbing center and climbing date, uploads video, then waits for AI classification.
- Users can upload multiple climbing videos in one logbook creation flow. Each uploaded video maps to a separate `UserProblem` and may complete classification independently.
- User should not manually choose wall/problem at upload start.
- UI needs upload progress, polling state, classification result, failure/review request path.
- If video upload is required, CTA should be disabled until required data and video are present.
- Current build target: `/logbook/new` should let the user upload a climbing video and then review the AI classification result on the same task flow.
- The result UI must communicate climbing success/failure clearly, including `SUCCESS`, `FAIL`, and `IN_PROGRESS` states from `UserProblem.status`.
- When multiple videos are uploaded, the UI should show per-video upload/classification status instead of treating the whole page as one binary result.
- A success result should emphasize completion and show useful context such as detected problem, level, problem types, completed date, and next actions like view logbook or upload another video.
- A failure result should avoid feeling punitive. It should explain that AI did not detect a valid top/hold completion, show retry/re-upload and review request options, and mention the 24h deletion/review policy when relevant.
- Figma Allowed Section frames named like “일지 조회 페이지 - 영상 업로드 중” and “일지 조회 페이지 - 영상 업로드 완료” are only rough references. Do not copy those layouts 1:1.
- The upload/result experience should be redesigned from product context and design system principles, even if it diverges from Figma. Prefer a clear custom flow over wireframe fidelity.

### Logbook Screen

- Monthly activity heatmap can show days with records.
- Day tap should open daily records or new record creation, but this affordance needs explicit guidance.
- Full logbook list and daily record list/detail are in the functional spec, not just monthly calendar.

### Onboarding Screen

- Body info and body photo are important because route finding ranks videos by body embedding similarity.
- Privacy explanation matters because the original body photo is discarded after embedding extraction.
- Reach fallback to height should be represented in UI.
- Body photo may be required for the best route-finding experience, but whether it is strictly required needs confirmation.

### Statistics Screen

- The Figma chart area likely maps to `UserProblemTypeCount`.
- Statistics should show problem type distribution, total solved count, type-specific success count, and later LLM feedback.

## Current Known Gaps Or Questions

- Notion context is not yet available.
- MVP route list and exact `BottomNav` IA need confirmation.
- Whether onboarding body photo is required or skippable needs confirmation.
- `Users.body_object_key` conflicts with the spec statement that body photos are discarded.
- How problem `level` 1-12 maps to displayed grade/color needs confirmation.
- Whether `profile` includes edit body info, nickname change, logout, and statistics entry needs confirmation.
- Whether user-facing review request UI is in MVP needs confirmation.
- Whether route finding should include multi-candidate wall confirmation in MVP needs confirmation.

## Implementation Guidance

- Do not implement admin registration flows in the user frontend unless explicitly requested.
- Treat Figma wireframes as rough references, not source of truth.
- Prefer product flow correctness over copying decorative UI from wireframes.
- For internal app screens, avoid logo-only AppBars unless there is a clear brand/context reason.
- Every persistent navigation/header/control region should earn its screen space by communicating location, navigation, status, or action.
- Use design system tokens and shared components, but do not keep a shared component if its role is wrong for the screen.
