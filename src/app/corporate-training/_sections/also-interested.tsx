"use client"
import { useId } from "react"
import { BookOpen } from "lucide-react"
import type { PublicProgram } from "@/lib/public-content"
import { SelectionTile } from "@/app/_components/selection-tile"
export function AlsoInterested({
  programs,
  primary,
  selected,
  onToggle,
}: {
  programs: Pick<PublicProgram, "slug" | "title">[]
  primary: string
  selected: string[]
  onToggle: (title: string) => void
}) {
  const helpId = useId()
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm leading-none font-medium">
        Also interested in (optional)
      </legend>
      <p id={helpId} className="text-muted-foreground mt-2 mb-3 text-xs">
        Tick any others you&rsquo;d like the proposal to cover.
      </p>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {programs
          .filter((p) => p.slug !== primary)
          .map((p) => (
            <SelectionTile
              key={p.slug}
              title={p.title}
              icon={BookOpen}
              checked={selected.includes(p.slug)}
              onChange={() => onToggle(p.slug)}
              describedBy={helpId}
            />
          ))}
      </div>
    </fieldset>
  )
}
