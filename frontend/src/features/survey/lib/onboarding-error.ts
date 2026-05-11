import { isAxiosError } from "axios";

import { backendErrorCodes, type BackendResponse } from "@/shared/api";

function getBackendErrorCode(error: unknown) {
  if (!isAxiosError<BackendResponse>(error)) {
    return undefined;
  }

  return error.response?.data.errorCode;
}

export function getOnboardingErrorMessage(error: unknown) {
  const errorCode = getBackendErrorCode(error);

  if (errorCode === backendErrorCodes.DUPLICATE_NICKNAME) {
    return "이미 사용 중인 닉네임입니다.";
  }

  if (errorCode === backendErrorCodes.NICKNAME_NOT_RESERVED) {
    return "닉네임 중복 확인을 다시 진행해 주세요.";
  }

  return "요청에 실패했습니다. 잠시 후 다시 시도해 주세요.";
}

export function isNicknameReservationError(error: unknown) {
  const errorCode = getBackendErrorCode(error);

  return (
    errorCode === backendErrorCodes.DUPLICATE_NICKNAME ||
    errorCode === backendErrorCodes.NICKNAME_NOT_RESERVED
  );
}
