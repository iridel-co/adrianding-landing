import type { UseFormRegisterReturn } from "react-hook-form"

export function RegistrationConsent({
  consentId,
  error,
  registration,
}: {
  consentId: string
  error?: string
  registration: UseFormRegisterReturn<"consent">
}) {
  return (
    <>
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          id={consentId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${consentId}-error` : undefined}
          className="accent-brand mt-1 size-4 shrink-0"
          {...registration}
        />
        <span className="text-muted-foreground text-sm leading-relaxed">
          I agree to Maximum Impact PH collecting and processing the information
          above to manage my workshop registration, in line with the Philippine
          Data Privacy Act.
        </span>
      </label>
      {/* Reserve error space so checkbox blur cannot move Back during a click. */}
      <p
        id={`${consentId}-error`}
        aria-live="polite"
        className="text-destructive -mt-3 min-h-5 text-sm"
      >
        {error}
      </p>
    </>
  )
}
