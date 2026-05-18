export const backendEndpoints = {
  auth: {
    reissue: "/auth/reissue",
    logout: "/auth/logout",
  },
  onboarding: {
    nickname: "/onboarding/nickname",
    survey: "/onboarding/survey",
  },
  usersMe: {
    profile: "/users/me",
    nickname: "/users/me/nickname",
    height: "/users/me/height",
    weight: "/users/me/weight",
    reach: "/users/me/reach",
    statistics: "/users/me/statistics",
    bodyImagePresignedUrl: "/users/me/body-image/presigned-url",
    bodyImageComplete: "/users/me/body-image/complete",
    devices: "/users/me/devices",
    recordsMonthly: "/users/me/records/monthly",
    recordsDaily: "/users/me/records/daily",
  },
  users: {
    aiChatStream: "/users/ai-chat/stream",
  },
  climbingCenter: {
    list: "/climbing-center",
    walls: (climbingCenterId: number) => `/climbing/${climbingCenterId}/walls`,
  },
  videos: {
    presignedUrl: "/videos/presigned-url",
    uploadsComplete: "/videos/uploads/complete",
  },
  userProblems: {
    byId: (id: number) => `/userProblem/${id}`,
    inquiry: (id: number) => `/userProblem/${id}/inquiry`,
  },
  walls: {
    presignedUrl: "/walls/presigned-url",
    imagesComplete: "/walls/images/complete",
    searchImagePresignedUrl: "/walls/search-image/presigned-url",
    searchImageComplete: "/walls/search-image/complete",
  },
  wallProblems: {
    presignedUrl: "/walls/problems/presigned-url",
    complete: "/walls/problems/complete",
  },
  problems: {
    similarVideos: (problemId: number) =>
      `/problems/${problemId}/similar-videos`,
  },
  test: "/test",
} as const;

export const backendErrorCodes = {
  REFRESH_TOKEN_EXPIRED: 1000,
  USER_NOT_FOUND: 1001,
  USER_NOT_AUTHENTICATED: 1002,
  ACCESS_DENIED: 1003,
  ACCESS_TOKEN_INVALID: 1004,
  DUPLICATE_NICKNAME: 1005,
  NICKNAME_NOT_RESERVED: 1006,
  FILE_SIZE_EXCEEDED: 2000,
  UNSUPPORTED_MEDIA_TYPE: 2001,
  INVALID_REQUEST: 2002,
  CLIMBING_CENTER_NOT_FOUND: 3000,
  WALL_IMAGE_REQUIRED: 3001,
  WALL_IMAGE_COUNT_EXCEEDED: 3002,
  INVALID_DEFAULT_WALL_IMAGE_COUNT: 3003,
  CLIMBING_CENTER_WALL_NOT_FOUND: 3004,
  PROBLEM_IMAGE_REQUIRED: 3005,
  PROBLEM_IMAGE_COUNT_EXCEEDED: 3006,
  PROBLEM_TYPE_REQUIRED: 3007,
  PROBLEM_TYPE_NOT_FOUND: 3008,
  DUPLICATE_PROBLEM_TYPE: 3009,
  INVALID_DEFAULT_PROBLEM_IMAGE_COUNT: 3010,
  PROBLEM_NOT_FOUND: 3011,
  BODY_EMBEDDING_NOT_FOUND: 3012,
  USER_PROBLEM_NOT_FOUND: 3013,
  DEMO_ERROR: 9999,
} as const;

export type BackendErrorName = keyof typeof backendErrorCodes;

export type BackendErrorCode =
  (typeof backendErrorCodes)[keyof typeof backendErrorCodes];

export type BackendStatusErrorCode = 400 | 500;

export type BackendResponse<TData = null> = {
  statusCode: number;
  message: string;
  errorCode?: BackendErrorCode | BackendStatusErrorCode;
  data?: TData;
};

export type EmptyBackendResponse = BackendResponse<null>;

export type TestResponse = BackendResponse<number>;
