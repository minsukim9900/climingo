import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";

import { SearchSelect } from "./search-select";

const climbingCenters = [
  { label: "더클라임 강남", value: "theclimb-gangnam" },
  { label: "서울숲 클라이밍", value: "seoul-forest" },
  { label: "홍대 볼더링", value: "hongdae-bouldering" },
  { label: "클라이밍파크 성수", value: "seongsu-park" },
];

function InteractiveSearchSelect() {
  const [value, setValue] = useState("");

  return (
    <div className="w-80">
      <SearchSelect
        helperText="초성으로도 검색할 수 있어요."
        label="암장"
        onValueChange={setValue}
        options={climbingCenters}
        placeholder="암장 이름 검색"
        value={value}
      />
    </div>
  );
}

const meta = {
  title: "Shared UI/SearchSelect",
  component: SearchSelect,
  tags: ["autodocs"],
  args: {
    onValueChange: () => undefined,
    options: climbingCenters,
    value: "",
  },
  render: () => <InteractiveSearchSelect />,
} satisfies Meta<typeof SearchSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ErrorState: Story = {
  render: () => (
    <div className="w-80">
      <SearchSelect
        error="암장을 선택해 주세요."
        label="암장"
        onValueChange={() => undefined}
        options={climbingCenters}
        placeholder="암장 이름 검색"
        value=""
      />
    </div>
  ),
};
