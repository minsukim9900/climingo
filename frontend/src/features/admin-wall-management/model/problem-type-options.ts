import {
  getProblemTypeLabel,
  problemTypes,
  type ProblemType,
} from "@/entities/problem";

const problemTypeIds: Record<ProblemType, number> = {
  PINCH: 1,
  POCKET: 2,
  CRIMP: 3,
  SLOPER: 4,
  BALANCE: 5,
  DYNAMIC: 6,
};

export const adminRouteProblemTypeOptions = problemTypes.map((type) => ({
  id: problemTypeIds[type],
  label: getProblemTypeLabel(type),
}));
