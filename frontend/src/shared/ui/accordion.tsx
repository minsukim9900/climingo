"use client";

import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";

import { cn } from "@/shared/lib/cn";

const accordionItemBase =
  "overflow-hidden border-b border-(--color-component-accordion-border)";
const accordionTriggerBase =
  "group flex w-full cursor-pointer items-center justify-between gap-3 bg-(--color-component-accordion-header-background) px-(--spacing-component-accordion-horizontal) py-(--spacing-component-accordion-vertical) text-left text-(--color-component-accordion-header-text)";
const accordionIcon =
  "size-5 shrink-0 text-(--color-component-accordion-header-icon) group-data-[state=open]:-scale-y-100";
const accordionContentBase =
  "overflow-hidden bg-(--color-component-accordion-content-background) text-(--color-component-accordion-content-text) data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down";
const accordionContentPadding =
  "px-(--spacing-component-accordion-horizontal) py-(--spacing-component-accordion-vertical)";

export function Accordion({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return (
    <AccordionPrimitive.Root className={cn("w-full", className)} {...props} />
  );
}

export function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      className={cn(accordionItemBase, className)}
      {...props}
    />
  );
}

export function AccordionTrigger({
  children,
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header>
      <AccordionPrimitive.Trigger
        className={cn(accordionTriggerBase, className)}
        {...props}
      >
        <span>{children}</span>
        <ChevronDown className={accordionIcon} />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      className={cn(accordionContentBase, className)}
      {...props}
    >
      <div className={accordionContentPadding}>{children}</div>
    </AccordionPrimitive.Content>
  );
}
