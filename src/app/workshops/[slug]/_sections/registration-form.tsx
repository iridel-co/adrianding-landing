"use client"

import { focusInvalidStep } from "@/app/_lib/focus-invalid-step"
import { FormSelect } from "@/app/_components/form-select"
import { FormErrorToast } from "@/app/_components/form-error-toast"

import { useEffect, useId, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useIntake } from "@/app/_lib/use-intake"
import { Turnstile } from "@/app/_components/turnstile"
import { saveReceipt } from "@/app/_lib/handoff"
import { registrationAcceptedSchema } from "@/lib/registration"
import type { IntakeConfig } from "@/lib/intake"
import { RegistrationConsent } from "./registration-consent"
import { RegistrationContact } from "./registration-contact"
import { BookingType } from "./booking-type"
import { GroupBookingPreview } from "./group-booking-preview"
import { RegistrationReview } from "./registration-review"
import { Controller, useForm, type FieldErrors } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  SALARY_RANGES,
  schema,
  STEPS,
  type FormValues,
} from "./registration-model"
import { FormField as Field } from "@/app/_components/form-field"
import { useStepNavigation } from "@/app/_lib/use-step-navigation"
import {
  registrationDefaults,
  useRegistrationDraft,
} from "./registration-drafts"
import { RegistrationFooter } from "./registration-footer"
import { useRegistrationStepMotion } from "./use-registration-step-motion"
import { Input } from "@/components/ui/input"
import type { WorkshopAvailability } from "@/lib/workshop-availability"
import { cn } from "@/lib/utils"

/** Progressive registration hands details to the dedicated confirmation route. */

type Props = {
  slug: string
  price: string
  workshopSessionId?: string
  intake?: IntakeConfig
  workshopTitle: string
  schedule: string
  venue: string
  phone?: string
  availability: WorkshopAvailability
  groupPreview?: boolean
}

export function RegistrationForm({
  slug,
  price,
  workshopSessionId,
  intake,
  workshopTitle,
  schedule,
  venue,
  availability,
  phone,
  groupPreview,
}: Props) {
  const [group, setGroup] = useState(false)
  const consentId = useId()
  const draftKey = workshopSessionId ?? slug
  const router = useRouter()
  const enabled = Boolean(
    intake?.enabled && workshopSessionId && availability.canRegister
  )
  const config: IntakeConfig = {
    origin: intake?.origin ?? "",
    siteKey: intake?.siteKey ?? "",
    enabled,
    turnstileEnabled: intake?.turnstileEnabled ?? true,
  }
  const attempt = useIntake("registration", config, workshopSessionId ?? slug)
  const { submitting, locked } = attempt
  const [token, setToken] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)

  const {
    step: navigationStep,
    pending,
    next: advance,
    back,
    goTo,
  } = useStepNavigation(STEPS.length, submitting)
  const step = locked && attempt.answers ? STEPS.length - 1 : navigationStep
  const showingGroup = group && step > 0
  const paneRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const previousStep = useRef(step)

  const {
    register,
    control: formControl,
    handleSubmit,
    trigger,
    getValues,
    reset,
    setError,
    setFocus,
    watch,

    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: registrationDefaults(draftKey, groupPreview),
  })

  const draft = useRegistrationDraft(draftKey, groupPreview, { watch, reset })

  useEffect(() => {
    if (previousStep.current === step) return
    previousStep.current = step
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current
      ?.closest("form")
      ?.querySelector('[data-slot="registration-content"]:not([hidden])')
      ?.scrollTo({ top: 0, behavior: "instant" })
  }, [step])

  useEffect(() => {
    if (!attempt.answers) return
    const values = Object.fromEntries(
      Object.entries(attempt.answers).filter(
        ([key]) => key !== "workshopSessionId"
      )
    )
    const recovered = schema.safeParse(values)
    if (recovered.success) reset(recovered.data)
  }, [attempt.answers, reset])

  useRegistrationStepMotion(paneRef, step)

  const next = () =>
    advance((captured) =>
      trigger(STEPS[captured].fields, { shouldFocus: true })
    )

  const changeBookingType = (nextGroup: boolean) => {
    if (nextGroup === group) return
    draft.switchType(nextGroup)
    setGroup(nextGroup)
  }

  const onInvalid = (fieldErrors: FieldErrors<FormValues>) =>
    focusInvalidStep(fieldErrors, STEPS, goTo, setFocus)

  const onSubmit = async (values: FormValues) => {
    if (!enabled || !workshopSessionId) {
      setError("root", {
        message:
          "Online registration is currently unavailable. Please contact the team directly.",
      })
      return
    }
    if ((config.turnstileEnabled && !token) || submitting) return
    let completed = false
    try {
      const result = await attempt.submit(
        { ...values, workshopSessionId },
        token ?? "",
        ""
      )
      const accepted = registrationAcceptedSchema.safeParse(result)
      if (!accepted.success) return
      completed = true
      draft.clear()
      saveReceipt({
        kind: "workshop",
        accepted: true,
        slug,
        workshopSessionId,
        workshopTitle,
        schedule,
        venue,
        price,
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        result: accepted.data,
      })
      router.push(`/workshops/${encodeURIComponent(slug)}/registered`)
    } finally {
      setToken(null)
      if (!completed) setResetKey((value) => value + 1)
    }
  }
  const current = STEPS[step]

  return (
    <form
      className="flex min-h-0 min-w-0 flex-col"
      noValidate
      onSubmit={(event) => {
        if (group && step > 0) {
          event.preventDefault()
          return
        }
        if (step < STEPS.length - 1) {
          event.preventDefault()
          void next()
          return
        }
        void handleSubmit(onSubmit, onInvalid)(event)
      }}
    >
      {/* Progress */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div
            key={s.title}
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
          Step {step + 1} of {STEPS.length} ·{" "}
          {group && step === 1 ? "People in your group" : current.title}
        </h2>
      </div>

      {step < 2 && (
        <p className="text-muted-foreground mt-2 text-xs">
          Fields are required unless marked optional.
        </p>
      )}
      {groupPreview && (
        <div
          ref={showingGroup ? paneRef : undefined}
          hidden={!showingGroup}
          className={showingGroup ? "mt-4 flex min-h-0 flex-col" : undefined}
        >
          <GroupBookingPreview
            title={workshopTitle}
            schedule={schedule}
            venue={venue}
            phone={phone}
            step={group ? step : 0}
            setStep={goTo}
            contact={{
              name: getValues("fullName"),
              email: getValues("email"),
              phone: getValues("phone"),
            }}
          />
        </div>
      )}
      <div
        hidden={showingGroup}
        data-slot="registration-content"
        className="min-h-0 min-w-0 overflow-x-hidden overflow-y-auto [scrollbar-color:var(--muted-foreground)_transparent] [scrollbar-width:thin]"
      >
        <fieldset
          disabled={locked || submitting}
          className="m-0 min-w-0 border-0 p-0"
        >
          <div
            ref={showingGroup ? undefined : paneRef}
            className="mt-4 space-y-5"
          >
            {step === 0 && (
              <>
                {groupPreview && (
                  <BookingType group={group} onChange={changeBookingType} />
                )}
                <RegistrationContact register={register} errors={errors} />
              </>
            )}

            {step === 1 && (
              <>
                <Field
                  label="Occupation / role"
                  error={errors.occupation?.message}
                >
                  {(control) => (
                    <Input
                      {...control}
                      className="h-12 text-base"
                      placeholder="e.g. Insurance advisor"
                      {...register("occupation")}
                    />
                  )}
                </Field>
                <Field label="Salary range" error={errors.salaryRange?.message}>
                  {(input) => (
                    <Controller
                      name="salaryRange"
                      control={formControl}
                      render={({ field }) => (
                        <FormSelect
                          {...input}
                          ref={field.ref}
                          name={field.name}
                          value={field.value}
                          onValueChange={field.onChange}
                          onBlur={field.onBlur}
                          disabled={locked || submitting}
                          aria-label="Salary range (required)"
                          placeholder="Select a range"
                          options={SALARY_RANGES.map((value) => ({
                            value,
                            label: value,
                          }))}
                        />
                      )}
                    />
                  )}
                </Field>
                <Field label="City (optional)" error={errors.city?.message}>
                  {(control) => (
                    <Input
                      {...control}
                      className="h-12 text-base"
                      autoComplete="address-level2"
                      placeholder="Cebu City"
                      {...register("city")}
                    />
                  )}
                </Field>
              </>
            )}

            {step === 2 && (
              <>
                <RegistrationReview
                  values={getValues}
                  workshopTitle={workshopTitle}
                  schedule={schedule}
                  venue={venue}
                />
                <RegistrationConsent
                  consentId={consentId}
                  error={errors.consent?.message}
                  registration={register("consent")}
                />
              </>
            )}
          </div>
        </fieldset>
        {step === 2 &&
          enabled &&
          config.turnstileEnabled &&
          intake?.siteKey && (
            <Turnstile
              siteKey={intake.siteKey}
              action="workshop-registration"
              onToken={setToken}
              resetKey={resetKey}
            />
          )}
        <FormErrorToast message={attempt.error || errors.root?.message} />
        {!availability.canRegister && (
          <p role="alert" className="text-destructive mt-6 text-sm">
            {availability.label}. Registration cannot be completed for this
            date.
          </p>
        )}
      </div>
      {!showingGroup && (
        <RegistrationFooter
          phone={phone}
          onBack={step > 0 ? back : undefined}
          backDisabled={pending || submitting || locked}
          final={step === STEPS.length - 1}
          pending={pending}
          submitting={submitting}
          disabled={
            step === STEPS.length - 1
              ? !enabled || (config.turnstileEnabled && !token) || submitting
              : pending || submitting || locked
          }
        />
      )}
    </form>
  )
}
