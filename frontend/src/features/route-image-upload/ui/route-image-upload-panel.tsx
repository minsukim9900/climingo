import { RouteImageUploadForm } from "./route-image-upload-form";
import { RouteImageUploadIntro } from "./route-image-upload-intro";

export function RouteImageUploadPanel() {
  return (
    <section>
      <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-[2rem] border p-5">
        <RouteImageUploadIntro />
        <RouteImageUploadForm />
      </div>
    </section>
  );
}
