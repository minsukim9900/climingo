export interface AdminCenter {
  address?: string;
  id: string;
  name: string;
}

export const adminCenters: AdminCenter[] = [
  {
    address: "서울 강남구",
    id: "1",
    name: "더클라임 강남",
  },
  {
    address: "서울 서초구",
    id: "2",
    name: "클라이밍파크 신논현점",
  },
  {
    address: "서울 동작구",
    id: "3",
    name: "더클라임 사당",
  },
];
