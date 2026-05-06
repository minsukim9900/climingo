export interface ClimbingGymOption {
  label: string;
  value: string;
  wallId: number;
}

export const climbingGymOptions: ClimbingGymOption[] = [
  { value: "theclimb-gangnam", label: "더클라임 강남점", wallId: 101 },
  {
    value: "theclimb-sinnonhyeon",
    label: "더클라임 신논현점",
    wallId: 102,
  },
  { value: "theclimb-yeonnam", label: "더클라임 연남점", wallId: 103 },
  { value: "theclimb-sadang", label: "더클라임 사당점", wallId: 104 },
  { value: "seoul-forest-climbing", label: "서울숲 클라이밍", wallId: 201 },
  { value: "boulder-friends", label: "볼더프렌즈", wallId: 301 },
];

export function getClimbingGymByWallId(wallId: number) {
  return climbingGymOptions.find((gym) => gym.wallId === wallId);
}
