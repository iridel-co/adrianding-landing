"use client"
import { useId, type Ref } from "react"
import { BookOpen } from "lucide-react"
import type { PublicProgram } from "@/lib/public-content"
import { SelectionTile } from "@/app/_components/selection-tile"
import { UNSURE_PROGRAM } from "./inquiry-model"

export function SignatureProgrammes({
  programs,
  primary,
  selected,
  onToggle,
  error,
  inputRef,
}: {
  programs: Pick<PublicProgram, "slug" | "title">[]
  primary: string
  selected: string[]
  onToggle: (slug: string) => void
  error?: string
  inputRef: Ref<HTMLInputElement>
}) {
  const helpId = useId()
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm leading-none font-medium">
        Signature programmes
      </legend>
      <p id={helpId} className="text-muted-foreground mt-2 mb-3 text-xs">
        Select one or more programmes. Your first selection is the preferred
        programme.
      </p>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {[...programs, { slug: UNSURE_PROGRAM, title: UNSURE_PROGRAM }].map(
          (p, index) => (
            <SelectionTile
              key={p.slug}
              title={p.title}
              icon={BookOpen}
              checked={primary === p.slug || selected.includes(p.slug)}
              inputRef={index === 0 ? inputRef : undefined}
              invalid={Boolean(error)}
              onChange={() => onToggle(p.slug)}
              describedBy={error ? `${helpId} ${helpId}-error` : helpId}
            />
          )
        )}
      </div>
      {error && (
        <p id={`${helpId}-error`} className="text-destructive text-sm">
          {error}
        </p>
      )}
    </fieldset>
  )
}
