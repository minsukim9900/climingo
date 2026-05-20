import { RouteImageUploadForm } from "./route-image-upload-form";
import { RouteImageUploadIntro } from "./route-image-upload-intro";

export function RouteImageUploadPanel() {
  return (
    <section>
      <div className="bg-semantic-surface-container-default rounded-semantic-surface-4xl flex flex-col p-4">
        <RouteImageUploadIntro />
        <RouteImageUploadForm />
      </div>
    </section>
  );
}
