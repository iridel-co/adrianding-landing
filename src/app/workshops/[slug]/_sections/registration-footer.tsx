import { ArrowLeft, ArrowRight, Phone, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

export function RegistrationFooter({
  phone,
  onBack,
  onStartOver,
  onAction,
  final,
  label,
  disabled,
  backDisabled,
  pending,
  submitting,
}: {
  phone?: string
  onBack?: () => void
  /** Replaces Back when a failed attempt has locked the form. */
  onStartOver?: () => void
  onAction?: () => void
  final?: boolean
  label?: string
  disabled?: boolean
  backDisabled?: boolean
  pending?: boolean
  submitting?: boolean
}) {
  return (
    <div className="mt-6 flex flex-col-reverse items-stretch gap-4 sm:flex-row sm:flex-wrap-reverse sm:items-center sm:justify-between sm:gap-x-6">
      <p className="text-muted-foreground/70 flex items-center gap-2 text-xs">
        <Phone className="size-3.5 shrink-0" />
        <span>
          Rather ask first?{" "}
          {phone ? "Call or text " : "See the contact details below."}
          {phone && (
            <a
              href={`tel:${phone.replace(/[^+\d]/g, "")}`}
              className="hover:text-foreground font-medium whitespace-nowrap underline"
            >
              {phone}
            </a>
          )}
        </span>
      </p>

      <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
        {(onStartOver ?? onBack) && (
          <Button
            className="min-w-0 flex-1 sm:flex-none"
            type="button"
            variant="ghost"
            onClick={onStartOver ?? onBack}
            disabled={!onStartOver && backDisabled}
          >
            {!onStartOver && <ArrowLeft className="size-4" />}
            {onStartOver ? "Start over" : "Back"}
          </Button>
        )}

        {!final ? (
          <Button
            className="min-w-0 flex-1 sm:flex-none"
            key="continue"
            type={onAction ? "button" : "submit"}
            variant="brand"
            onClick={(event) => {
              if (event.detail >= 2) event.preventDefault()
              else onAction?.()
            }}
            disabled={disabled}
            aria-busy={pending}
          >
            {label ?? "Continue"}
            <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button
            className="min-w-0 flex-1 whitespace-nowrap sm:flex-none"
            key="submit"
            onClick={onAction}
            type={onAction ? "button" : "submit"}
            variant="brand"
            disabled={disabled}
          >
            {label ?? (submitting ? "Submitting…" : "Finish")}
            <Check className="size-4 shrink-0" aria-hidden />
          </Button>
        )}
      </div>
    </div>
  )
}
