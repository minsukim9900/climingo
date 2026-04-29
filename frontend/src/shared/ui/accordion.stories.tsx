import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion";

const meta = {
  title: "Shared UI/Accordion",
  component: Accordion,
  tags: ["autodocs"],
  args: {
    collapsible: true,
    type: "single",
  },
  render: () => (
    <Accordion className="w-90" collapsible defaultValue="item-1" type="single">
      <AccordionItem value="item-1">
        <AccordionTrigger>포트폴리오 소개</AccordionTrigger>
        <AccordionContent>
          핵심 프로젝트와 기술 스택을 한눈에 보여주는 섹션입니다.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>경력 요약</AccordionTrigger>
        <AccordionContent>
          최근 3년간 진행한 주요 업무와 성과를 정리합니다.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
} satisfies Meta<typeof Accordion>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
