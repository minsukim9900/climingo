"use client";

import { useEffect, useRef, useState } from "react";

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
const FAST_TYPING_INTERVAL_MS = 10;
const FASTEST_TYPING_INTERVAL_MS = 4;
const STREAM_IDLE_TIMEOUT_MS = 30_000;

function getTypingInterval(queueLength: number): number {
  if (queueLength > 200) return FASTEST_TYPING_INTERVAL_MS;
  if (queueLength > 80) return FAST_TYPING_INTERVAL_MS;
  return TYPING_INTERVAL_MS;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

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

        // `id`, `retry` 필드는 현재 사용하지 않으므로 의도적으로 무시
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

  // initialText는 fallback 용도로만 쓰이므로 ref에 담아둔다.
  // effect의 deps에 넣으면 부모가 새 값을 내려줄 때마다 스트림이 통째로
  // 재시작되어 진행 중인 응답이 끊긴다.
  const initialTextRef = useRef(initialText);
  useEffect(() => {
    initialTextRef.current = initialText;
  }, [initialText]);

  useEffect(() => {
    if (!shouldStream) {
      setText(initialTextRef.current);
      setIsStreaming(false);
      return;
    }

    const reducedMotion = prefersReducedMotion();
    const controller = new AbortController();

    let cancelled = false;
    let streamEnded = false;
    let buffer = "";

    const typingQueue: string[] = [];
    let typingTimer: ReturnType<typeof setTimeout> | null = null;
    let idleTimer: ReturnType<typeof setTimeout> | null = null;

    const clearTypingTimer = () => {
      if (typingTimer !== null) {
        clearTimeout(typingTimer);
        typingTimer = null;
      }
    };

    const clearIdleTimer = () => {
      if (idleTimer !== null) {
        clearTimeout(idleTimer);
        idleTimer = null;
      }
    };

    // 일정 시간 동안 바이트가 들어오지 않으면 스트림을 끊는다.
    const resetIdleTimer = () => {
      clearIdleTimer();
      idleTimer = setTimeout(() => {
        console.warn("SSE idle timeout, aborting stream.");
        controller.abort();
      }, STREAM_IDLE_TIMEOUT_MS);
    };

    const finishIfPossible = () => {
      if (!cancelled && streamEnded && typingQueue.length === 0) {
        setIsStreaming(false);
        clearIdleTimer();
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

      // 큐가 길수록 빠르게 타이핑해서 네트워크 속도를 못 따라가는 상황을 방지
      typingTimer = setTimeout(typeNext, getTypingInterval(typingQueue.length));
    };

    const enqueueTypingText = (content: string) => {
      if (!content) return;

      // prefers-reduced-motion 사용자에겐 타이핑 효과 없이 바로 붙인다.
      if (reducedMotion) {
        setText((prev) => prev + content);
        return;
      }

      // 매우 긴 문자열에서 spread 호출이 스택 한계를 넘는 경우 방지
      for (const ch of content) {
        typingQueue.push(ch);
      }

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

      if (name === "connected" || name === "started") {
        return;
      }

      if (name === "cached") {
        const parsed = safeJsonParse<CachedAiChatResponse>(data);

        stopTyping();
        streamEnded = true;

        setText(parsed?.fullContent ?? initialTextRef.current);
        setIsStreaming(false);
        clearIdleTimer();
        // 캐시 이벤트 이후에는 더 받을 필요가 없으므로 연결을 끊는다.
        controller.abort();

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

        setText((prev) => prev || initialTextRef.current);
        setIsStreaming(false);
        clearIdleTimer();
        controller.abort();

        return;
      }

      if (name === "done") {
        streamEnded = true;
        clearIdleTimer();
        finishIfPossible();
      }
    };

    const fetchStream = async () => {
      setText("");
      setIsStreaming(true);
      resetIdleTimer();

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
            clearIdleTimer();
            finishIfPossible();
            break;
          }

          // 바이트가 들어왔으니 idle watchdog 갱신
          resetIdleTimer();

          const raw = decoder.decode(value, { stream: true });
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
      if (controller.signal.aborted) {
        return;
      }

      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      streamEnded = true;
      clearIdleTimer();

      if (typingQueue.length === 0) {
        setText((prev) => prev || initialTextRef.current);
        setIsStreaming(false);
      }
    });

    return () => {
      cancelled = true;
      streamEnded = true;
      stopTyping();
      clearIdleTimer();
      controller.abort();
    };
  }, [shouldStream]);

  return (
    <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm-relaxed font-body-sm mt-4">
      {text}
      {isStreaming && (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-[1em] w-0.5 translate-y-0.5 animate-pulse bg-current align-middle"
        />
      )}
    </p>
  );
}
