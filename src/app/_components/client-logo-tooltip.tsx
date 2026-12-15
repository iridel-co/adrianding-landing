import type { ReactNode } from "react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function ClientLogoTooltip({
  name,
  children,
  keyboardAccessible = true,
}: {
  name: string
  children: ReactNode
  keyboardAccessible?: boolean
}) {
  return (
    <Tooltip disableHoverableContent>
      <TooltipTrigger asChild>
        <span
          className="inline-flex"
          tabIndex={keyboardAccessible ? 0 : undefined}
        >
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-64 [overflow-wrap:anywhere]">
        {name}
      </TooltipContent>
    </Tooltip>
  )
}
