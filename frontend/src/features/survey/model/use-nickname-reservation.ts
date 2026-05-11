import { type ChangeEvent, useState } from "react";

import { getNicknameValidationMessage } from "../lib/get-nickname-validation-message";
import { getOnboardingErrorMessage } from "../lib/onboarding-error";
import { useRegisterNickname } from "./use-register-nickname";

type NicknameReservationState = {
  value: string;
  confirmedValue: string | null;
  error?: string;
};

const initialNicknameReservationState: NicknameReservationState = {
  value: "",
  confirmedValue: null,
};

export function useNicknameReservation() {
  const registerNicknameMutation = useRegisterNickname();
  const [state, setState] = useState(initialNicknameReservationState);
  const isConfirmed = state.confirmedValue === state.value;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setState({
      value: event.target.value,
      confirmedValue: null,
      error: undefined,
    });
  };

  const showError = (message: string) => {
    setState((currentState) => ({
      ...currentState,
      confirmedValue: null,
      error: message,
    }));
  };

  const showNeedCheckError = () => {
    showError("닉네임 중복 확인을 먼저 진행해 주세요.");
  };

  const handleCheck = async () => {
    const nicknameToCheck = state.value;
    const validationMessage = getNicknameValidationMessage(nicknameToCheck);

    if (validationMessage) {
      showError(validationMessage);
      return;
    }

    setState((currentState) => ({ ...currentState, error: undefined }));

    // 오래된 응답이 더 최근 입력값을 덮어쓰지 않도록 최신 상태와 비교한다.
    try {
      await registerNicknameMutation.mutateAsync({ nickname: nicknameToCheck });
      setState((currentState) => {
        if (currentState.value !== nicknameToCheck) {
          return currentState;
        }

        return { ...currentState, confirmedValue: nicknameToCheck };
      });
    } catch (error) {
      setState((currentState) => {
        if (currentState.value !== nicknameToCheck) {
          return currentState;
        }

        return {
          ...currentState,
          confirmedValue: null,
          error: getOnboardingErrorMessage(error),
        };
      });
    }
  };

  return {
    error: state.error,
    isChecking: registerNicknameMutation.isPending,
    isConfirmed,
    onChange: handleChange,
    onCheck: handleCheck,
    showError,
    showNeedCheckError,
    value: state.value,
  };
}
