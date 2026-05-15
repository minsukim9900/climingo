import { queryOptions } from "@tanstack/react-query";

import { getSimilarProblemVideos } from "./get-similar-problem-videos";
import { problemQueryKeys } from "./query-keys";

export const problemQueries = {
  similarVideos: (problemId: number) =>
    queryOptions({
      queryKey: problemQueryKeys.similarVideos(problemId),
      queryFn: () => getSimilarProblemVideos(problemId),
    }),
};
