import { Button } from "@/shared/ui";

import { BodyAnalysisUploadSection } from "./body-analysis-upload-section";
import { BodyProfileSection } from "./body-profile-section";
import { GenderSection } from "./gender-section";
import { NicknameSection } from "./nickname-section";

interface OnboardingSurveyFormProps {
  uploadedBodyImageUrl?: string;
}

export function OnboardingSurveyForm({
  uploadedBodyImageUrl,
}: OnboardingSurveyFormProps = {}) {
  return (
    <div className="space-y-8">
      <NicknameSection />
      <GenderSection />
      <BodyProfileSection />
      <BodyAnalysisUploadSection uploadedBodyImageUrl={uploadedBodyImageUrl} />

      <Button raised size="lg" type="button" width="full">
        시작하기
      </Button>
    </div>
  );
}
