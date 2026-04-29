import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Tag } from "./tag";

const meta = {
  title: "Shared UI/Tag",
  component: Tag,
  tags: ["autodocs"],
  args: {
    children: "기본 태그",
  },
} satisfies Meta<typeof Tag>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Success: Story = {
  args: {
    tone: "success",
    children: "성공",
  },
};

export const Warning: Story = {
  args: {
    tone: "warning",
    children: "주의",
  },
};

export const Error: Story = {
  args: {
    tone: "error",
    children: "오류",
  },
};

export const RouteOrange: Story = {
  args: {
    tone: "routeOrange",
    dot: true,
    children: "루트 강조",
  },
};
