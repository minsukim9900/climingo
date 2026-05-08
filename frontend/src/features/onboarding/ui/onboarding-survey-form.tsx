import { Button } from "@/shared/ui";

import { BodyAnalysisUploadSection } from "./body-analysis-upload-section";
import { BodyProfileSection } from "./body-profile-section";
import { GenderSection } from "./gender-section";
import { NicknameSection } from "./nickname-section";

export function OnboardingSurveyForm() {
  return (
    <div className="space-y-8">
      <NicknameSection />
      <GenderSection />
      <BodyProfileSection />
      <BodyAnalysisUploadSection />

      <Button raised size="lg" type="button" width="full">
        시작하기
      </Button>
    </div>
  );
}
