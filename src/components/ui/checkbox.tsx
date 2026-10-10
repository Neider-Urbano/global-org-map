"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { CheckIcon, MinusIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative inline-grid size-4.5 shrink-0 cursor-pointer place-items-center rounded-[5px] border border-input bg-transparent outline-none transition-[background-color,border-color,box-shadow,scale] duration-150 select-none",
        "hover:border-ring/60 active:scale-90 focus-visible:ring-3 focus-visible:ring-ring/40",
        "data-checked:border-primary/70 data-checked:bg-primary/15 data-checked:text-primary data-checked:shadow-[0_0_12px_-2px_var(--color-primary)]",
        "data-indeterminate:border-primary/50 data-indeterminate:text-primary",
        "data-disabled:cursor-not-allowed data-disabled:opacity-55 data-disabled:active:scale-100",
        "dark:bg-input/30",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        keepMounted
        render={(indicatorProps, state) => (
          <span
            {...indicatorProps}
            className="grid place-items-center transition-[opacity,scale] duration-150 data-unchecked:scale-50 data-unchecked:opacity-0"
          >
            {state.indeterminate ? (
              <MinusIcon className="size-3" strokeWidth={3} />
            ) : (
              <CheckIcon className="size-3" strokeWidth={3} />
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
