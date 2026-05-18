import { useMutation } from "@tanstack/react-query";
import { useSetAtom } from "jotai";

import { searchImageMutations } from "../api/search-image.mutations";
import { searchResultAtom } from "./search-result-atom";

export function useUploadAndAnalyze() {
  const setSearchResult = useSetAtom(searchResultAtom);

  return useMutation({
    ...searchImageMutations.analyze(),
    onSuccess: ({ problems, wallImageUrl }) => {
      setSearchResult({
        problems,
        wallImageUrl,
      });
    },
  });
}
