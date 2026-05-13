import { uploadLogbookVideo } from "./upload-logbook-video";

export const logbookVideoUploadMutations = {
  upload: () => ({
    mutationFn: uploadLogbookVideo,
  }),
};
