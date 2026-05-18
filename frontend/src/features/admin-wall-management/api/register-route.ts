import { completeProblemImageUpload } from "./complete-problem-image-upload";
import { issueProblemImagePresignedUrls } from "./issue-problem-image-presigned-urls";
import type { RegisterRouteRequest, RegisterRouteResponse } from "./types";
import { uploadToS3 } from "./upload-to-s3";

function getFileExt(file: File): string {
  return file.name.split(".").pop()?.toLowerCase() ?? "";
}

export async function registerRoute({
  angleImages,
  climbingCenterWallId,
  level,
  problemTypeIds,
  representativeImage,
  topX,
  topY,
}: RegisterRouteRequest): Promise<RegisterRouteResponse> {
  const problemImages = [
    { file: representativeImage, isDefault: true },
    ...angleImages.map((file) => ({ file, isDefault: false })),
  ];
  const presigned = await issueProblemImagePresignedUrls({
    climbingCenterWallId,
    level,
    problemImages: problemImages.map(({ file, isDefault }) => ({
      contentType: file.type,
      fileExt: getFileExt(file),
      fileSize: file.size,
      isDefault,
    })),
    problemTypes: problemTypeIds,
    topX,
    topY,
  });

  await Promise.all(
    presigned.images.map((image, index) =>
      uploadToS3(image.uploadUrl, problemImages[index].file),
    ),
  );

  await completeProblemImageUpload({
    problemId: presigned.problemId,
    images: presigned.images.map((image) => ({
      objectKey: image.objectKey,
      problemTopEmbeddingId: image.problemTopEmbeddingId,
    })),
  });

  return {
    problemId: presigned.problemId,
    thumbnailUrl: presigned.images[0]?.publicUrl,
  };
}
