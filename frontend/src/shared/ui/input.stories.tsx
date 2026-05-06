import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Search, CircleAlert } from "lucide-react";

import { Input } from "./input";

const meta = {
  title: "Shared UI/Input",
  component: Input,
  tags: ["autodocs"],
  args: {
    id: "storybook-input",
    label: "닉네임",
    placeholder: "닉네임을 입력하세요",
  },
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithHelper: Story = {
  args: {
    helperText: "2~12자 이내로 입력해주세요.",
  },
};

export const WithError: Story = {
  args: {
    error: "닉네임 형식이 올바르지 않습니다.",
    defaultValue: "@@@",
    trailing: <CircleAlert className="size-4" />,
  },
};

export const WithLeadingIcon: Story = {
  args: {
    leading: <Search className="size-4" />,
    label: "검색",
    placeholder: "검색어를 입력하세요",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: "비활성 값",
  },
};
