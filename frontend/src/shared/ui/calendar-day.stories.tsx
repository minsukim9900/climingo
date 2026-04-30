import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { CalendarDay } from "./calendar-day";

const meta = {
  title: "Shared UI/CalendarDay",
  component: CalendarDay,
  tags: ["autodocs"],
  args: {
    day: 28,
  },
} satisfies Meta<typeof CalendarDay>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Today: Story = {
  args: {
    activityLevel: 3,
    today: true,
  },
};

export const ActivityLevels: Story = {
  render: () => (
    <div className="flex gap-3">
      {[0, 1, 2, 3, 4, 5].map((level) => (
        <CalendarDay
          key={level}
          activityLevel={level as 0 | 1 | 2 | 3 | 4 | 5}
          day={level + 1}
        />
      ))}
    </div>
  ),
};
