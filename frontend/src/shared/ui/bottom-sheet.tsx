"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";

import { cn } from "@/shared/lib/cn";

const BottomSheet = DialogPrimitive.Root;
const BottomSheetTrigger = DialogPrimitive.Trigger;
const BottomSheetClose = DialogPrimitive.Close;

function BottomSheetContent({
  children,
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="bg-semantic-surface-overlay fixed inset-0 z-50" />
      <DialogPrimitive.Content
        className={cn(
          "bg-component-bottom-sheet-background shadow-component-bottom-sheet-default rounded-t-component-bottom-sheet-corner max-h-component-bottom-sheet-max-height fixed inset-x-0 bottom-0 z-50 flex flex-col px-4 pb-6 outline-hidden",
          className,
        )}
        {...props}
      >
        <div className="bg-component-bottom-sheet-handle mx-auto my-3 h-1.5 w-12 rounded-full" />
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

function BottomSheetHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("mb-4 space-y-1 text-left", className)} {...props} />
  );
}

function BottomSheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn(
        "text-component-bottom-sheet-text text-section-title font-section-title-strong",
        className,
      )}
      {...props}
    />
  );
}

function BottomSheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn(
        "text-semantic-text-neutral-secondary text-body-sm",
        className,
      )}
      {...props}
    />
  );
}

function BottomSheetDismiss({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return (
    <DialogPrimitive.Close
      className={cn(
        "text-component-bottom-sheet-text size-component-bottom-sheet-dismiss-size focus-visible:outline-semantic-border-focus absolute top-3 right-3 inline-flex items-center justify-center rounded-full outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    >
      <X className="size-4" />
      <span className="sr-only">닫기</span>
    </DialogPrimitive.Close>
  );
}

export {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetDismiss,
  BottomSheetHeader,
  BottomSheetTitle,
  BottomSheetTrigger,
};
