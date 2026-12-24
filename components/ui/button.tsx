import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
export const buttonVariants = cva(
  "btn inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:opacity-60",
  {
    variants: {
      variant: {
        default: "primary",
        outline: "outline-btn",
        destructive: "danger",
        ghost: "ghost",
      },
      size: { default: "", sm: "small" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={twMerge(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
