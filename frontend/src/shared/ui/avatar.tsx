import * as React from "react";

import { cn } from "@/shared/lib/cn";

const sizeStyles = {
  sm: "size-[var(--spacing-component-avatar-diameter-sm)] text-lg",
  lg: "size-[var(--spacing-component-avatar-diameter-lg)] text-3xl",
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
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-(--color-component-avatar-background) text-(--color-semantic-text-neutral-primary)",
        sizeStyles[size],
        ring &&
          "ring-2 ring-(--color-component-avatar-ring) ring-offset-2 ring-offset-white",
        className,
      )}
      {...props}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt={alt ?? ""} className="h-full w-full object-cover" src={src} />
      ) : (
        <span className="font-semibold uppercase">{initials}</span>
      )}
    </div>
  );
}
