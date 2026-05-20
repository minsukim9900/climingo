import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      // Role-based text tokens are font-size utilities, not text colors.
      text: [
        "micro-label",
        "toggle-label",
        "body",
        "body-sm",
        "body-sm-relaxed",
        "caption",
        "section-title",
        "section-title-lg",
        "card-title",
        "screen-title",
        "hero-title-compact",
        "display-sm",
        "display",
        "app-bar-title",
        "button-label-sm",
        "button-label-md",
        "button-label-lg",
        "input-label",
        "input-helper",
        "input-control",
        "select-label",
        "select-trigger",
        "select-content",
        "select-helper",
        "calendar-day",
        "google-sign-in-label",
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
