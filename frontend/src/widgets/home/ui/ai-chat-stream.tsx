"use client";

import { useEffect, useState } from "react";

import { backendEndpoints } from "@/shared/api";

interface AiChatStreamProps {
  initialText: string;
  shouldStream: boolean;
}

interface SseEvent {
  name: string;
  data: string;
}

interface ParseSseResult {
  events: SseEvent[];
  remaining: string;
}

interface CachedAiChatResponse {
  fullContent: string;
}

interface StreamAiChatChunkResponse {
  content: string;
}

interface ErrorResponse {
  message: string;
}

const TYPING_INTERVAL_MS = 20;

function parseSseEvents(raw: string, buffer: string): ParseSseResult {
  const full = (buffer + raw).replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  const blocks = full.split("\n\n");
  const remaining = blocks.pop() ?? "";

  const events = blocks
    .map((block) => {
      let name = "message";
      const dataLines: string[] = [];

      for (const line of block.split("\n")) {
        if (!line || line.startsWith(":")) continue;

        const colonIndex = line.indexOf(":");
        if (colonIndex === -1) continue;

        const field = line.slice(0, colonIndex);
        let value = line.slice(colonIndex + 1);

        if (value.startsWith(" ")) {
          value = value.slice(1);
        }

        if (field === "event") {
          name = value.trim();
        }

        if (field === "data") {
          dataLines.push(value);
        }
      }

      return {
        name,
        data: dataLines.join("\n"),
      };
    })
    .filter((event) => event.data.length > 0);

  return { events, remaining };
}

function safeJsonParse<T>(data: string): T | null {
  try {
    return JSON.parse(data) as T;
  } catch {
    return null;
  }
}

export function AiChatStream({ initialText, shouldStream }: AiChatStreamProps) {
  const [text, setText] = useState(shouldStream ? "" : initialText);
  const [isStreaming, setIsStreaming] = useState(shouldStream);

  useEffect(() => {
    if (!shouldStream) {
      setText(initialText);
      setIsStreaming(false);
      return;
    }

    const controller = new AbortController();

    let cancelled = false;
    let streamEnded = false;
    let buffer = "";

    const typingQueue: string[] = [];
    let typingTimer: ReturnType<typeof setTimeout> | null = null;

    const clearTypingTimer = () => {
      if (typingTimer !== null) {
        clearTimeout(typingTimer);
        typingTimer = null;
      }
    };

    const finishIfPossible = () => {
      if (!cancelled && streamEnded && typingQueue.length === 0) {
        setIsStreaming(false);
      }
    };

    const typeNext = () => {
      if (cancelled) return;

      const nextChar = typingQueue.shift();

      if (nextChar === undefined) {
        typingTimer = null;
        finishIfPossible();
        return;
      }

      setText((prev) => prev + nextChar);

      typingTimer = setTimeout(typeNext, TYPING_INTERVAL_MS);
    };

    const enqueueTypingText = (content: string) => {
      if (!content) return;

      typingQueue.push(...Array.from(content));

      if (typingTimer === null) {
        typeNext();
      }
    };

    const stopTyping = () => {
      typingQueue.length = 0;
      clearTypingTimer();
    };

    const handleSseEvent = (event: SseEvent) => {
      const { name, data } = event;

      if (name === "connected") {
        return;
      }

      if (name === "started") {
        return;
      }

      if (name === "cached") {
        const parsed = safeJsonParse<CachedAiChatResponse>(data);

        stopTyping();
        streamEnded = true;

        setText(parsed?.fullContent ?? initialText);
        setIsStreaming(false);

        return;
      }

      if (name === "chunk") {
        const parsed = safeJsonParse<StreamAiChatChunkResponse>(data);

        if (!parsed?.content) return;

        enqueueTypingText(parsed.content);

        return;
      }

      if (name === "error") {
        const parsed = safeJsonParse<ErrorResponse>(data);

        console.error("SSE error event:", parsed?.message ?? data);

        stopTyping();
        streamEnded = true;

        setText((prev) => prev || initialText);
        setIsStreaming(false);

        return;
      }

      if (name === "done") {
        streamEnded = true;
        finishIfPossible();
      }
    };

    const fetchStream = async () => {
      setText("");
      setIsStreaming(true);

      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

      const response = await fetch(
        `${baseUrl}${backendEndpoints.users.aiChatStream}`,
        {
          method: "GET",
          credentials: "include",
          signal: controller.signal,
          headers: {
            Accept: "text/event-stream",
          },
        },
      );

      if (!response.ok) {
        throw new Error(`SSE request failed: ${response.status}`);
      }

      if (!response.body) {
        throw new Error("SSE response body is empty.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            streamEnded = true;
            finishIfPossible();
            break;
          }

          const raw = decoder.decode(value, { stream: true });

          // 디버깅 필요하면 잠깐 열어봐
          // console.log(JSON.stringify(raw));

          const parsed = parseSseEvents(raw, buffer);
          buffer = parsed.remaining;

          for (const event of parsed.events) {
            handleSseEvent(event);
          }
        }
      } finally {
        reader.releaseLock();
      }
    };

    fetchStream().catch((err: unknown) => {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      console.error("SSE fetch failed:", err);

      streamEnded = true;
      stopTyping();

      setIsStreaming(false);
      setText((prev) => prev || initialText);
    });

    return () => {
      cancelled = true;
      streamEnded = true;
      stopTyping();
      controller.abort();
    };
  }, [shouldStream, initialText]);

  return (
    <p className="mt-4 text-sm leading-[22px] font-medium text-[#57534e]">
      {text}
      {isStreaming && (
        <span className="ml-0.5 inline-block animate-pulse">▎</span>
      )}
    </p>
  );
}
