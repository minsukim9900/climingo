import { completeWallImageUpload } from "./complete-wall-image-upload";
import { issueWallImagePresignedUrls } from "./issue-wall-image-presigned-urls";
import type { RegisterWallRequest, RegisterWallResponse } from "./types";
import { uploadToS3 } from "./upload-to-s3";

function getFileExt(file: File): string {
  return file.name.split(".").pop()?.toLowerCase() ?? "";
}

export async function registerWall({
  angleImages,
  climbingCenterId,
  representativeImage,
}: RegisterWallRequest): Promise<RegisterWallResponse> {
  const wallImages = [
    { file: representativeImage, isDefault: true },
    ...angleImages.map((file) => ({ file, isDefault: false })),
  ];
  const presigned = await issueWallImagePresignedUrls({
    climbingCenterId,
    climbingWallImages: wallImages.map(({ file, isDefault }) => ({
      contentType: file.type,
      fileExt: getFileExt(file),
      fileSize: file.size,
      isDefault,
    })),
  });

  await Promise.all(
    presigned.images.map((image, index) =>
      uploadToS3(image.uploadUrl, wallImages[index].file),
    ),
  );

  await completeWallImageUpload({
    climbingCenterWallId: presigned.climbingCenterWallId,
    images: presigned.images.map((image) => ({
      climbingCenterWallImageId: image.climbingCenterWallImageId,
      objectKey: image.objectKey,
    })),
  });

  return { climbingCenterWallId: presigned.climbingCenterWallId };
}
