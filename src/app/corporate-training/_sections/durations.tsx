"use client"

import { useRef } from "react"
import { Clock } from "lucide-react"
import { ScrollArrows } from "@/app/_components/scroll-arrows"
import { useHorizontalOverflow } from "@/app/_lib/use-horizontal-overflow"
import { useReducedMotionSafe } from "@/app/_lib/use-reduced-motion-safe"

const formats = [
  { name: "Keynote", hours: "1 hour" },
  { name: "Pocket", hours: "2 hours" },
  { name: "Half day", hours: "3–4 hours" },
  { name: "Full day", hours: "8 hours" },
  { name: "Two days", hours: "16 hours" },
]

export function CorporateDurations() {
  const rail = useRef<HTMLDivElement>(null)
  const { edges } = useHorizontalOverflow(rail, {
    resetKey: "training-durations",
  })
  const reducedMotion = useReducedMotionSafe()
  return (
    <section
      aria-labelledby="training-durations"
      className="mx-auto max-w-7xl px-6 py-16 sm:px-8"
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2
          id="training-durations"
          className="font-serif text-3xl tracking-tight sm:text-4xl"
        >
          Training durations
        </h2>
        {(edges.left || edges.right) && (
          <ScrollArrows
            className="flex"
            edges={edges}
            previousLabel="Previous durations"
            nextLabel="Next durations"
            onNudge={(direction) =>
              rail.current?.scrollBy({
                left: direction * (rail.current.clientWidth * 0.8),
                behavior: reducedMotion ? "instant" : "smooth",
              })
            }
          />
        )}
      </div>
      <div
        ref={rail}
        className="no-scrollbar snap-x snap-mandatory overflow-x-auto pb-1"
      >
        <ul className="flex gap-4">
          {formats.map(({ name, hours }) => (
            <li
              key={name}
              className="border-border/60 bg-muted/30 min-w-36 flex-1 shrink-0 snap-start rounded-xl border p-4"
            >
              <h3 className="font-semibold">{name}</h3>
              <p className="text-muted-foreground mt-2 flex items-center gap-2 text-sm">
                <Clock aria-hidden className="text-brand size-4" />
                {hours}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
