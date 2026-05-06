import { Button } from "@/shared/ui";

import { BodyAnalysisUploadSection } from "./body-analysis-upload-section";
import { BodyProfileSection } from "./body-profile-section";
import { GenderSection } from "./gender-section";
import { NicknameSection } from "./nickname-section";
import { ReachInfoNotice } from "./reach-info-notice";

interface OnboardingSurveyFormProps {
  uploadedBodyImageUrl?: string;
}

export function OnboardingSurveyForm({
  uploadedBodyImageUrl,
}: OnboardingSurveyFormProps = {}) {
  return (
    <div className="space-y-10">
      <NicknameSection />
      <GenderSection />
      <BodyProfileSection />
      <ReachInfoNotice />
      <BodyAnalysisUploadSection uploadedBodyImageUrl={uploadedBodyImageUrl} />

      <Button raised size="lg" type="button" width="full">
        다음
      </Button>
    </div>
  );
}
