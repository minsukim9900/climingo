import { atom } from "jotai";

import type { ProblemResult } from "../api/types";

export type SearchResult = {
  problems: ProblemResult[];
};

export const searchResultAtom = atom<SearchResult | null>(null);
