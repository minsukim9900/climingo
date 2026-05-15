import { RouteImageUploadForm } from "./route-image-upload-form";
import { RouteImageUploadIntro } from "./route-image-upload-intro";

export function RouteImageUploadPanel() {
  return (
    <section>
      <div className="flex flex-col rounded-[32px] bg-white p-4">
        <RouteImageUploadIntro />
        <RouteImageUploadForm />
      </div>
    </section>
  );
}
