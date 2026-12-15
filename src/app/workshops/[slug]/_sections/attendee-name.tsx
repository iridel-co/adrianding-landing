"use client"

import { useEffect, useRef, useState } from "react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export function AttendeeName({ name }: { name: string }) {
  const bounds = useRef<HTMLSpanElement>(null)
  const [truncated, setTruncated] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (expanded || !bounds.current) return
    const measure = () => {
      const text = bounds.current?.firstElementChild
      if (text) setTruncated(text.scrollWidth > text.clientWidth)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(bounds.current)
    measure()
    void document.fonts.ready.then(measure)
    return () => observer.disconnect()
  }, [expanded, name])

  return (
    <span ref={bounds} className="block min-w-0">
      {truncated || expanded ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className={cn(
                  "focus-visible:ring-ring block w-full rounded-sm text-left focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset",
                  expanded
                    ? "[overflow-wrap:anywhere] whitespace-normal"
                    : "truncate"
                )}
                aria-expanded={expanded}
                onClick={() => setExpanded(!expanded)}
              >
                {name}
              </button>
            </TooltipTrigger>
            {!expanded && (
              <TooltipContent className="z-[110] max-w-64 [overflow-wrap:anywhere]">
                {name}
              </TooltipContent>
            )}
          </Tooltip>
        </TooltipProvider>
      ) : (
        <span className="block truncate">{name}</span>
      )}
    </span>
  )
}
