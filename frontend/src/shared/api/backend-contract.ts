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
    nickname: "/users/me/nickname",
    height: "/users/me/height",
    weight: "/users/me/weight",
    reach: "/users/me/reach",
  },
  test: "/test",
} as const;

export const backendErrorCodes = {
  DEMO_ERROR: 9999,
  REFRESH_TOKEN_EXPIRED: 1000,
  USER_NOT_FOUND: 1001,
  USER_NOT_AUTHENTICATED: 1002,
  ACCESS_DENIED: 1003,
  ACCESS_TOKEN_INVALID: 1004,
  DUPLICATE_NICKNAME: 1005,
  NICKNAME_NOT_RESERVED: 1006,
} as const;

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
