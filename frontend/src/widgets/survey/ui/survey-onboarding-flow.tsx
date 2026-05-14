"use client";

import { SurveyForm } from "@/features/survey";

import { BodyAnalysisUploadSection } from "./body-analysis-upload-section";

export function SurveyOnboardingFlow() {
  return (
    <SurveyForm
      bodyAnalysisSlot={<BodyAnalysisUploadSection />}
      // onSubmitSuccess={() => window.location.replace("/?notification=prompt")}
    />
  );
}
