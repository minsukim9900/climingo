export const problemQueryKeys = {
  all: ["problem"] as const,
  similarVideos: (problemId: number) =>
    [...problemQueryKeys.all, "similar-videos", problemId] as const,
};
