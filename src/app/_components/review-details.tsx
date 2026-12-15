import type { LucideIcon } from "lucide-react"

export function ReviewDetails({
  items,
  bare = false,
}: {
  bare?: boolean
  items: {
    label: string
    value: string
    icon: LucideIcon
    emphasis?: boolean
    section?: string
  }[]
}) {
  return (
    <dl
      className={
        bare
          ? "grid gap-x-6 gap-y-3 sm:grid-cols-2"
          : "border-border/60 bg-muted/30 grid gap-x-6 gap-y-5 rounded-xl border p-5 sm:grid-cols-2"
      }
    >
      {items.map(({ label, value, icon: Icon, emphasis, section }) => (
        <div
          key={label}
          className={emphasis || section ? "sm:col-span-2" : undefined}
        >
          {section && (
            <div className="border-border/60 mb-4 border-t pt-3 text-sm font-semibold">
              {section}
            </div>
          )}
          <div className="flex min-w-0 gap-3">
            <Icon aria-hidden className="text-brand mt-0.5 size-4 shrink-0" />
            <div className="min-w-0">
              <dt className="text-muted-foreground text-xs">{label}</dt>
              <dd
                className={`text-foreground mt-1 leading-snug [overflow-wrap:anywhere] ${emphasis ? "text-lg font-semibold" : "text-sm font-medium"}`}
              >
                {value}
              </dd>
            </div>
          </div>
        </div>
      ))}
    </dl>
  )
}
