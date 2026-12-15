"use client"

import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from "react"
import { cn } from "@/lib/utils"

export function RegistrationScrollPane({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  const [scrolling, setScrolling] = useState(false)
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(idleTimer.current), [])

  return (
    <div
      {...props}
      data-scrolling={scrolling || undefined}
      className={cn(
        "-mx-3 min-h-0 min-w-0 overflow-x-hidden overflow-y-auto px-3 [scrollbar-color:transparent_transparent] [scrollbar-width:thin] focus-within:[scrollbar-color:var(--muted-foreground)_transparent] data-[scrolling=true]:[scrollbar-color:var(--muted-foreground)_transparent]",
        className
      )}
      onScroll={(event) => {
        props.onScroll?.(event)
        setScrolling(true)
        clearTimeout(idleTimer.current)
        idleTimer.current = setTimeout(() => setScrolling(false), 600)
      }}
    />
  )
}
