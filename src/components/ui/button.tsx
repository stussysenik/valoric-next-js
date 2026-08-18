"use client";

import { cn } from "@/lib/utils";
import {
  forwardRef,
  Children,
  cloneElement,
  isValidElement,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg" | "icon";
  asChild?: boolean;
}

const buttonClasses = (variant: string, size: string, className?: string) =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none",
    {
      "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25":
        variant === "primary",
      "bg-muted text-foreground hover:bg-muted/80": variant === "secondary",
      "border border-border bg-transparent hover:bg-muted":
        variant === "outline",
      "bg-transparent hover:bg-muted": variant === "ghost",
      "bg-destructive text-destructive-foreground hover:bg-destructive/90":
        variant === "destructive",
    },
    {
      "h-9 px-4 text-sm": size === "sm",
      "h-11 px-6 text-sm": size === "md",
      "h-14 px-8 text-base": size === "lg",
      "h-9 w-9 p-0": size === "icon",
    },
    className,
  );

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      asChild,
      children,
      ...props
    },
    ref,
  ) => {
    if (asChild) {
      const child = Children.only(children);
      if (isValidElement(child)) {
        return cloneElement(
          child as React.ReactElement<{ className?: string }>,
          {
            className: buttonClasses(variant, size, className),
            ...props,
          },
        );
      }
      return child as ReactNode;
    }

    return (
      <button
        ref={ref}
        className={buttonClasses(variant, size, className)}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
