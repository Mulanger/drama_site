import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-pill border border-transparent font-medium whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-ink text-surface hover:bg-ink/90",
        signal: "bg-signal text-surface hover:bg-signal/90",
        outline: "border-rule bg-surface text-ink hover:text-signal",
        secondary: "bg-paper text-ink hover:bg-rule-soft",
        ghost: "bg-transparent text-ink hover:bg-rule-soft",
        destructive: "bg-signal text-surface hover:bg-signal/90",
        link: "h-auto rounded-none px-0 text-ink underline-offset-4 hover:text-signal hover:underline",
      },
      size: {
        default: "min-h-touch px-5 text-nav",
        xs: "min-h-touch px-3 text-meta",
        sm: "min-h-touch px-4 text-nav",
        lg: "min-h-touch px-6 text-nav",
        icon: "size-touch",
        "icon-xs": "size-touch",
        "icon-sm": "size-touch",
        "icon-lg": "size-touch",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
