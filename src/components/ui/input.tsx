import * as React from "react"
import { cn } from "@/lib/utils"

// Standard HTML input ko props haru extend gareko
export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

// Input component - form fields ko lagi stylized input element
// Focus state, disabled state ra file input styling handle garxa
// forwardRef le parent component bata ref pass garna dinxa
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
