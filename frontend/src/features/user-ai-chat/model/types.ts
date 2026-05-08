export const aiChatSseEvents = [
  "connected",
  "cached",
  "started",
  "chunk",
  "error",
] as const;

export type AiChatSseEvent = (typeof aiChatSseEvents)[number];
