import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/utils";

const variants = {
  default: "bg-primary text-primary-foreground hover:brightness-110",
  outline: "border border-border bg-background text-foreground hover:bg-muted",
  ghost: "text-foreground hover:bg-muted",
};
export function Button({ variant = "default", asChild, className, type, ...props }:
  ComponentProps<"button"> & { variant?: keyof typeof variants; asChild?: boolean }) {
  const Component = asChild ? Slot : "button";
  return <Component type={asChild ? undefined : type ?? "button"}
    className={cn("inline-flex min-h-10 items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50", variants[variant], className)}
    {...props} />;
}

