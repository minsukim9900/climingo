"use client";

import { useRouter } from "next/navigation";

import { type ReactNode, type SubmitEvent, useState } from "react";

import type { UserGender } from "@/entities/user";
import { Button } from "@/shared/ui";

import {
  getOnboardingErrorMessage,
  isNicknameReservationError,
} from "../lib/onboarding-error";
import { readSurveyRequest } from "../lib/read-survey-request";
import { useNicknameReservation } from "../model/use-nickname-reservation";
import { useSubmitSurvey } from "../model/use-submit-survey";

import { BodyProfileSection } from "./body-profile-section";
import { GenderSection } from "./gender-section";
import { NicknameSection } from "./nickname-section";

interface SurveyFormProps {
  bodyAnalysisSlot?: ReactNode;
}

export function SurveyForm({ bodyAnalysisSlot }: SurveyFormProps) {
  const router = useRouter();
  const nicknameReservation = useNicknameReservation();
  const submitSurveyMutation = useSubmitSurvey();
  const [selectedGender, setSelectedGender] = useState<UserGender | "">("");
  const [formError, setFormError] = useState<string | undefined>();
  const isSubmitDisabled =
    !nicknameReservation.isConfirmed ||
    !selectedGender ||
    nicknameReservation.isChecking ||
    submitSurveyMutation.isPending;

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!nicknameReservation.isConfirmed) {
      nicknameReservation.showNeedCheckError();
      return;
    }

    if (!selectedGender) {
      setFormError("성별을 선택해 주세요.");
      return;
    }

    setFormError(undefined);

    try {
      const surveyRequest = readSurveyRequest(
        new FormData(event.currentTarget),
      );

      await submitSurveyMutation.mutateAsync(surveyRequest);
      router.replace("/?notification=prompt");
    } catch (error) {
      const errorMessage = getOnboardingErrorMessage(error);

      if (isNicknameReservationError(error)) {
        nicknameReservation.showError(errorMessage);
        return;
      }

      setFormError(errorMessage);
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <NicknameSection
        error={nicknameReservation.error}
        isCheckDisabled={submitSurveyMutation.isPending}
        isChecking={nicknameReservation.isChecking}
        isConfirmed={nicknameReservation.isConfirmed}
        nickname={nicknameReservation.value}
        onNicknameChange={nicknameReservation.onChange}
        onNicknameCheck={nicknameReservation.onCheck}
      />
      <GenderSection
        onGenderChange={setSelectedGender}
        selectedGender={selectedGender}
      />
      <BodyProfileSection />
      <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-[2rem] border p-5">
        {bodyAnalysisSlot}
      </div>

      {formError ? (
        <p
          className="text-semantic-status-error-fg text-body-sm leading-body-sm font-body-sm"
          role="alert"
        >
          {formError}
        </p>
      ) : null}

      <Button
        disabled={isSubmitDisabled}
        raised
        size="lg"
        type="submit"
        width="full"
      >
        {submitSurveyMutation.isPending ? "시작 중" : "시작하기"}
      </Button>
    </form>
  );
}
