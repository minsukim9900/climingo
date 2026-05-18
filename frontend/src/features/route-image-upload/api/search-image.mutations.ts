import { completeSearchImage } from "./complete-search-image";
import { getSearchImagePresignedUrl } from "./get-search-image-presigned-url";
import { uploadToS3 } from "./upload-to-s3";

function getFileExt(file: File): string {
  return file.name.split(".").pop() ?? file.type.split("/")[1] ?? "jpg";
}

// TODO: 백엔드가 wallImageUrl을 내려주면 이 임시 값을 삭제하세요.
const temporaryWallImageUrl = "/body-analysis-fallback.png";

export const searchImageMutations = {
  analyze: () => ({
    mutationFn: async ({ file }: { file: File }) => {
      const { uploadUrl, objectKey } = await getSearchImagePresignedUrl({
        contentType: file.type,
        fileExt: getFileExt(file),
        fileSize: file.size,
      });

      await uploadToS3(uploadUrl, file);

      const result = await completeSearchImage({ objectKey: objectKey });

      return {
        problems: result.problems,
        wallImageUrl: result.wallImageUrl ?? temporaryWallImageUrl,
      };
    },
  }),
};
