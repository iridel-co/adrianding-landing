import { Check, UserRound, UsersRound } from "lucide-react"
import { cn } from "@/lib/utils"
import { useId } from "react"

export function BookingType({
  group,
  onChange,
}: {
  group: boolean
  onChange: (group: boolean) => void
}) {
  const name = useId()
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">Booking type</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          { title: "Individual booking", icon: UserRound, group: false },
          { title: "Group booking", icon: UsersRound, group: true },
        ].map((option) => {
          const checked = group === option.group
          return (
            <label
              key={option.title}
              className={cn(
                "has-[:focus-visible]:ring-brand flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm font-medium has-[:focus-visible]:ring-2",
                checked
                  ? "bg-brand border-brand text-brand-foreground"
                  : "bg-muted/40 border-border"
              )}
            >
              <input
                className="sr-only"
                type="radio"
                name={name}
                checked={checked}
                onChange={() => onChange(option.group)}
              />
              <option.icon aria-hidden className="size-5 shrink-0" />
              <span className="flex-1">{option.title}</span>
              {checked && <Check aria-hidden className="size-4 shrink-0" />}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
