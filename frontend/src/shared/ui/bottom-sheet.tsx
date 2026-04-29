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
          "fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col rounded-t-(--spacing-component-bottom-sheet-corner-radius) bg-(--color-component-bottom-sheet-background) px-4 pb-6 shadow-(--shadow-component-bottom-sheet-default) outline-none",
          className,
        )}
        {...props}
      >
        <div className="mx-auto my-3 h-1.5 w-12 rounded-full bg-(--color-component-bottom-sheet-handle)" />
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
        "text-lg font-semibold text-(--color-component-bottom-sheet-text)",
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
        "text-sm text-(--color-semantic-text-neutral-secondary)",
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
        "absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-full text-(--color-component-bottom-sheet-text)",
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
