import { completeSearchImage } from "./complete-search-image";
import { getSearchImagePresignedUrl } from "./get-search-image-presigned-url";
import { uploadToS3 } from "./upload-to-s3";

function getFileExt(file: File): string {
  return file.name.split(".").pop() ?? file.type.split("/")[1] ?? "jpg";
}

export const searchImageMutations = {
  analyze: () => ({
    mutationFn: async ({
      file,
    }: {
      file: File;
    }) => {
      const { uploadUrl, objectKey, publicUrl } = await getSearchImagePresignedUrl({
        contentType: file.type,
        fileExt: getFileExt(file),
        fileSize: file.size,
      });

      console.log("presigned url: ", uploadUrl);
      console.log("public url: ", publicUrl);

      await uploadToS3(uploadUrl, file);

      const result = await completeSearchImage({objectKey: objectKey});

      return { problems: result.problems };
    },
  }),
};
