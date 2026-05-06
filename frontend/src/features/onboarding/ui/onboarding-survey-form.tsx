import { Button } from "@/shared/ui";

import { BodyProfileSection } from "./body-profile-section";
import { GenderSection } from "./gender-section";
import { NicknameSection } from "./nickname-section";

export function OnboardingSurveyForm() {
  return (
    <div className="space-y-8">
      <NicknameSection />
      <GenderSection />
      <BodyProfileSection />

      <Button raised size="lg" type="button" width="full">
        시작하기
      </Button>
    </div>
  );
}
