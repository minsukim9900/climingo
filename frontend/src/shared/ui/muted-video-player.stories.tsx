import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { MutedVideoPlayer } from "./muted-video-player";

const meta = {
  title: "Shared UI/MutedVideoPlayer",
  component: MutedVideoPlayer,
  tags: ["autodocs"],
  args: {
    "aria-label": "예시 완등 영상",
    src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  },
} satisfies Meta<typeof MutedVideoPlayer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
