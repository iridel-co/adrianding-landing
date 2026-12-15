import type { RefObject } from "react"
import { cn } from "@/lib/utils"

export function RegistrationProgress({
  titles,
  step,
  headingRef,
}: {
  titles: readonly string[]
  step: number
  headingRef: RefObject<HTMLHeadingElement | null>
}) {
  return (
    <>
      {/* Progress */}
      <div className="flex items-center gap-2">
        {titles.map((title, i) => (
          <div
            key={title}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              i <= step ? "bg-brand" : "bg-border"
            )}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-muted-foreground text-xs tracking-[0.1em] uppercase outline-none"
        >
          Step {step + 1} of {titles.length} · {titles[step]}
        </h2>
      </div>
      {step < 2 && (
        <p className="text-muted-foreground mt-2 text-xs">
          Fields are required unless marked optional.
        </p>
      )}
    </>
  )
}
