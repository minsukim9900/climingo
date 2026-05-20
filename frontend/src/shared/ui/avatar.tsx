import * as React from "react";

import { cn } from "@/shared/lib/cn";

const sizeStyles = {
  sm: "size-component-avatar-diameter-sm text-section-title",
  lg: "size-component-avatar-diameter-lg text-display-sm",
} as const;

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  initials?: string;
  size?: keyof typeof sizeStyles;
  ring?: boolean;
}

export function Avatar({
  alt,
  className,
  initials,
  ring = false,
  size = "sm",
  src,
  ...props
}: AvatarProps) {
  return (
    <div
      className={cn(
        "bg-component-avatar-background text-semantic-text-neutral-primary relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full",
        sizeStyles[size],
        ring &&
          "ring-component-avatar-ring ring-2 ring-offset-2 ring-offset-white",
        className,
      )}
      {...props}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt={alt ?? ""} className="h-full w-full object-cover" src={src} />
      ) : (
        <span className="font-content-strong uppercase">{initials}</span>
      )}
    </div>
  );
}
