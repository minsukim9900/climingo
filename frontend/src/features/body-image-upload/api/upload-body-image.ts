import { completeBodyImageUpload } from "./complete-body-image-upload";
import { issueBodyImagePresignedUrl } from "./issue-body-image-presigned-url";
import type { UploadBodyImageRequest } from "./types";

export async function uploadBodyImage({
  file,
}: UploadBodyImageRequest): Promise<void> {
  const presigned = await issueBodyImagePresignedUrl({
    contentType: file.type,
    fileExt: file.name.split(".").pop()?.toLowerCase() ?? "",
    fileSize: file.size,
  });

  const putResponse = await fetch(presigned.uploadUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type },
  });

  if (!putResponse.ok) {
    throw new Error("BODY_IMAGE_S3_UPLOAD_FAILED");
  }

  await completeBodyImageUpload({ objectKey: presigned.objectKey });
}
