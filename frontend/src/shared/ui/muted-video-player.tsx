"use client";

import * as React from "react";
import { Pause, Play } from "lucide-react";

import { cn } from "@/shared/lib/cn";

const firstFrameThumbnailFragment = "#t=0.001";

export interface MutedVideoPlayerProps extends Omit<
  React.VideoHTMLAttributes<HTMLVideoElement>,
  "children" | "className" | "controls" | "muted"
> {
  className?: string;
  controlsLabel?: string;
  overlay?: React.ReactNode;
  videoClassName?: string;
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "0:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export function MutedVideoPlayer({
  className,
  controlsLabel = "영상 재생 제어",
  onEnded,
  onLoadedMetadata,
  onPause,
  onPlay,
  onTimeUpdate,
  overlay,
  poster,
  src,
  videoClassName,
  ...props
}: MutedVideoPlayerProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const shouldLoadFirstFrameThumbnail =
    typeof src === "string" && src.length > 0 && !poster && !src.includes("#");
  const resolvedSrc = shouldLoadFirstFrameThumbnail
    ? `${src}${firstFrameThumbnailFragment}`
    : src;

  const syncVideoState = () => {
    const video = videoRef.current;
    if (!video) return;

    setCurrentTime(video.currentTime);
    setDuration(Number.isFinite(video.duration) ? video.duration : 0);
  };

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch(() => setIsPlaying(false));
      return;
    }

    video.pause();
  };

  const handleSeek = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(event.target.value);
    const video = videoRef.current;

    setCurrentTime(nextTime);

    if (video) {
      video.currentTime = nextTime;
    }
  };

  const handleLoadedMetadata = (
    event: React.SyntheticEvent<HTMLVideoElement>,
  ) => {
    syncVideoState();
    onLoadedMetadata?.(event);
  };

  const handleTimeUpdate = (event: React.SyntheticEvent<HTMLVideoElement>) => {
    syncVideoState();
    onTimeUpdate?.(event);
  };

  const handlePlay = (event: React.SyntheticEvent<HTMLVideoElement>) => {
    setIsPlaying(true);
    onPlay?.(event);
  };

  const handlePause = (event: React.SyntheticEvent<HTMLVideoElement>) => {
    setIsPlaying(false);
    onPause?.(event);
  };

  const handleEnded = (event: React.SyntheticEvent<HTMLVideoElement>) => {
    setIsPlaying(false);
    onEnded?.(event);
  };

  return (
    <div
      className={cn(
        "bg-component-video-background relative overflow-hidden",
        className,
      )}
    >
      <video
        className={cn("block h-auto w-full", videoClassName)}
        muted
        playsInline
        poster={poster}
        preload="metadata"
        ref={videoRef}
        src={resolvedSrc}
        onEnded={handleEnded}
        onLoadedMetadata={handleLoadedMetadata}
        onPause={handlePause}
        onPlay={handlePlay}
        onTimeUpdate={handleTimeUpdate}
        {...props}
      />
      {overlay}
      <div
        aria-label={controlsLabel}
        className="bg-semantic-surface-scrim-soft text-semantic-text-neutral-inverse absolute inset-x-0 bottom-0 z-10 flex items-center gap-2 px-3 py-2 backdrop-blur-sm"
        role="group"
      >
        <button
          aria-label={isPlaying ? "일시정지" : "재생"}
          className="focus-visible:outline-semantic-border-focus bg-component-icon-on-inverse-muted-background active:bg-component-icon-on-inverse-subtle-background flex size-10 shrink-0 items-center justify-center rounded-full outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={handleTogglePlay}
          type="button"
        >
          {isPlaying ? (
            <Pause aria-hidden="true" className="size-4" />
          ) : (
            <Play aria-hidden="true" className="size-4 translate-x-px" />
          )}
        </button>
        <input
          aria-label="영상 재생 위치"
          className="accent-semantic-brand-primary bg-semantic-text-neutral-inverse-subtle h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full disabled:cursor-not-allowed disabled:opacity-60"
          disabled={duration === 0}
          max={duration}
          min={0}
          step="0.1"
          type="range"
          value={duration === 0 ? 0 : currentTime}
          onChange={handleSeek}
        />
        <span className="text-caption leading-caption font-caption tabular-nums">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>
    </div>
  );
}
