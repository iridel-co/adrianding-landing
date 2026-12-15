import { Check, type LucideIcon } from "lucide-react"
import type { Ref } from "react"
import { cn } from "@/lib/utils"

// "Also interested in" tiles (2026-09-24). Selected = filled brand + white
// check badge + slight scale + brand glow. The border AND the glow change
// together with the fill on hover in both states (memory rule).
const TILE_BASE =
  "relative flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-3 text-left text-sm font-medium select-none transition-[background-color,border-color,box-shadow,color,scale] duration-200 ease-out motion-reduce:transition-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background"
const TILE_OFF =
  "border-input bg-background text-foreground shadow-sm shadow-black/5 hover:border-brand/60 hover:bg-brand/5 hover:shadow-md hover:shadow-brand/15"
const TILE_ON =
  "border-brand bg-brand text-brand-foreground scale-[1.02] shadow-lg shadow-brand/35 hover:border-brand-accent hover:bg-brand-accent hover:shadow-brand-accent/45"
const TILE_ICON_BASE =
  "flex size-9 shrink-0 items-center justify-center rounded-md transition-colors duration-200 motion-reduce:transition-none"
const TILE_ICON_OFF = "bg-brand/10 text-brand"
const TILE_ICON_ON = "bg-white/15 text-brand-foreground"
const TILE_CHECK_BASE =
  "flex size-5 shrink-0 items-center justify-center rounded-full transition-colors duration-200 motion-reduce:transition-none"
const TILE_CHECK_OFF = "border-input border text-transparent"
const TILE_CHECK_ON = "bg-background text-brand"

export function SelectionTile({
  title,
  icon: Icon,
  checked,
  onChange,
  type = "checkbox",
  name,
  describedBy,
  inputRef,
  invalid,
}: {
  title: string
  icon: LucideIcon
  checked: boolean
  onChange: () => void
  type?: "checkbox" | "radio"
  name?: string
  describedBy?: string
  inputRef?: Ref<HTMLInputElement>
  invalid?: boolean
}) {
  return (
    <label
      className={cn(
        TILE_BASE,
        checked ? TILE_ON : TILE_OFF,
        checked &&
          type === "radio" &&
          "hover:border-brand hover:bg-brand hover:shadow-brand/35"
      )}
    >
      <input
        ref={inputRef}
        aria-invalid={invalid || undefined}
        type={type}
        name={name}
        className="sr-only"
        checked={checked}
        onChange={onChange}
        aria-describedby={describedBy}
      />
      <span
        className={cn(TILE_ICON_BASE, checked ? TILE_ICON_ON : TILE_ICON_OFF)}
      >
        <Icon className="size-[1.125rem]" aria-hidden />
      </span>
      <span className="flex-1 leading-snug">{title}</span>
      <span
        aria-hidden
        className={cn(
          TILE_CHECK_BASE,
          checked ? TILE_CHECK_ON : TILE_CHECK_OFF
        )}
      >
        <Check className="size-3.5" strokeWidth={3} />
      </span>
    </label>
  )
}
