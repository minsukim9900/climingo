import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";

import {
  Select,
  SelectContent,
  SelectField,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

function InteractiveSelect() {
  const [value, setValue] = useState("");

  return (
    <div className="w-[320px]">
      <SelectField helperText="국가를 선택해주세요." label="국가">
        <Select onValueChange={setValue} value={value}>
          <SelectTrigger aria-label="국가 선택">
            <SelectValue placeholder="국가 선택" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="kr">대한민국</SelectItem>
            <SelectItem value="jp">일본</SelectItem>
            <SelectItem value="us">미국</SelectItem>
          </SelectContent>
        </Select>
      </SelectField>
    </div>
  );
}

const meta = {
  title: "Shared UI/Select",
  component: Select,
  tags: ["autodocs"],
  render: () => <InteractiveSelect />,
} satisfies Meta<typeof Select>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ErrorState: Story = {
  render: () => (
    <div className="w-[320px]">
      <SelectField error="필수 항목입니다." label="직무">
        <Select>
          <SelectTrigger aria-label="직무 선택" hasError>
            <SelectValue placeholder="직무 선택" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="frontend">Frontend</SelectItem>
            <SelectItem value="backend">Backend</SelectItem>
            <SelectItem value="design">Design</SelectItem>
          </SelectContent>
        </Select>
      </SelectField>
    </div>
  ),
};
