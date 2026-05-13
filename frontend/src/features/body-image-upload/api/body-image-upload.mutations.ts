import { uploadBodyImage } from "./upload-body-image";

export const bodyImageUploadMutations = {
  upload: () => ({
    mutationFn: uploadBodyImage,
  }),
};
