"use client";

import { useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import { ArrowLeft, Pause, Play } from "lucide-react";

import { AppBar, Button, IconButton } from "@/shared/ui";

interface ThreeDRouteFindingPageProps {
  url: string;
}

const SPEED_OPTIONS = [
  { value: "0.25", label: "0.25x" },
  { value: "0.5", label: "0.5x" },
  { value: "0.75", label: "0.75x" },
  { value: "1", label: "1x" },
  { value: "1.5", label: "1.5x" },
  { value: "2", label: "2x" },
  { value: "4", label: "4x" },
];

const CAMERA_OPTIONS = [
  { id: "front", label: "정면" },
  { id: "angle", label: "사선" },
  { id: "side", label: "측면" },
] as const;

export function ThreeDRouteFindingPage({ url }: ThreeDRouteFindingPageProps) {
  const router = useRouter();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [frame, setFrame] = useState(0);
  const [maxFrame, setMaxFrame] = useState(0);
  const [speed, setSpeed] = useState("0.5");
  const [activeCamera, setActiveCamera] = useState<"front" | "angle" | "side">("angle");

  const getDoc = () => iframeRef.current?.contentDocument ?? null;

  const handleLoad = () => {
    const doc = getDoc();
    if (!doc) return;
    const frameInput = doc.getElementById("frame") as HTMLInputElement | null;
    if (frameInput) setMaxFrame(Number(frameInput.max) || 0);
  };

  // 재생 중 프레임 위치 동기화
  useEffect(() => {
    const interval = setInterval(() => {
      const doc = getDoc();
      if (!doc) return;
      const frameInput = doc.getElementById("frame") as HTMLInputElement | null;
      const playBtn = doc.getElementById("play") as HTMLButtonElement | null;
      if (frameInput) setFrame(Number(frameInput.value));
      if (playBtn) setIsPlaying(playBtn.textContent?.trim() === "Pause");
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const togglePlay = () => {
    getDoc()?.getElementById("play")?.click();
  };

  const seekFrame = (value: number) => {
    const doc = getDoc();
    const frameInput = doc?.getElementById("frame") as HTMLInputElement | null;
    if (!frameInput) return;
    frameInput.value = String(value);
    frameInput.dispatchEvent(new Event("input", { bubbles: true }));
    setFrame(value);
  };

  const changeSpeed = (value: string) => {
    const doc = getDoc();
    const speedSelect = doc?.getElementById("speed") as HTMLSelectElement | null;
    if (!speedSelect) return;
    speedSelect.value = value;
    speedSelect.dispatchEvent(new Event("change", { bubbles: true }));
    setSpeed(value);
  };

  const changeCamera = (view: "front" | "angle" | "side") => {
    getDoc()?.getElementById(view)?.click();
    setActiveCamera(view);
  };

  return (
    <>
      <iframe
        ref={iframeRef}
        allow="fullscreen"
        className="h-full w-full border-none"
        src={`/api/3d-proxy?url=${encodeURIComponent(url)}`}
        title="3D 루트파인딩"
        onLoad={handleLoad}
      />

      {/* 커스텀 헤더 오버레이 */}
      <div className="fixed inset-x-0 top-0 z-10">
        {/* 앱바 */}
        <AppBar
          leading={
            <IconButton
              aria-label="뒤로 가기"
              icon={<ArrowLeft />}
              onClick={() => router.back()}
            />
          }
          title="3D 루트파인딩"
        />

        {/* 재생 컨트롤 */}
        <div className="flex items-center gap-3 border-b border-(--color-component-app-bar-border) bg-(--color-component-app-bar-background) px-3 py-2">
          <IconButton
            aria-label={isPlaying ? "일시정지" : "재생"}
            icon={isPlaying ? <Pause /> : <Play />}
            onClick={togglePlay}
          />
          <input
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-(--color-primitive-gray-200) accent-(--color-semantic-brand-primary)"
            max={maxFrame}
            min={0}
            type="range"
            value={frame}
            onChange={(e) => seekFrame(Number(e.target.value))}
          />
          <select
            className="h-9 cursor-pointer rounded-(--radius-component-button-default) border border-(--color-component-button-secondary-default-border) bg-(--color-component-button-secondary-default-bg) px-2 text-(length:--text-button-label-sm) text-(--color-component-button-secondary-default-fg) outline-none"
            value={speed}
            onChange={(e) => changeSpeed(e.target.value)}
          >
            {SPEED_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* 카메라 뷰 */}
        <div className="flex gap-2 bg-(--color-component-app-bar-background) px-4 pb-3 pt-2">
          {CAMERA_OPTIONS.map(({ id, label }) => (
            <Button
              key={id}
              size="sm"
              type="button"
              variant={activeCamera === id ? "primary" : "secondary"}
              onClick={() => changeCamera(id)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
    </>
  );
}
