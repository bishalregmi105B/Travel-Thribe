import { forwardRef } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

// Button component ko variants haru define gareko
const buttonVariants = cva(
  // Base styles - sabai variants ma apply hune
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      // Variant - button ko main style types
      variant: {
        default:
          "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      // Size - button ko dimensions ra padding
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    // Default variants - variant ra size specify nabhaeko case ma
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

// Button component ko props ko interface
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

/**
 * Button component - website ko lagi reusable button
 * 
 * Features:
 * - Multiple design variants (default, outline, secondary, etc)
 * - Multiple sizes (sm, default, lg)
 * - asChild prop for composition
 * - TypeScript type safety
 * 
 * @param props - Button ko props haru
 * @param ref - Button ko reference
 * @returns React button component
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    // asChild true bhaye Slot use garne - child component lai render garna
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={buttonVariants({ variant, size, className })}
        ref={ref}
        {...props}
      />
    );
  }
);

// Display name set garne for React DevTools
Button.displayName = "Button";

// Button variants ra main component export garne
export { Button, buttonVariants };
