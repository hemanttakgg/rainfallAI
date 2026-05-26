import * as React from "react"

import { cn } from "@/lib/utils"

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-32 w-full resize-none rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white/86 outline-none transition placeholder:text-white/30 focus:border-cyan-300/35 focus:ring-2 focus:ring-cyan-300/10",
      className,
    )}
    {...props}
  />
))

Textarea.displayName = "Textarea"

export { Textarea }
