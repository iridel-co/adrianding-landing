"use client"

import type { GroupPreviewPricing } from "./workshop-prices"
import { focusInvalidStep } from "@/app/_lib/focus-invalid-step"
import { FormErrorToast } from "@/app/_components/form-error-toast"

import { useEffect, useId, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useIntake } from "@/app/_lib/use-intake"
import { Turnstile } from "@/app/_components/turnstile"
import { saveReceipt } from "@/app/_lib/handoff"
import { registrationAcceptedSchema } from "@/lib/registration"
import type { IntakeConfig } from "@/lib/intake"
import { sampleClientDetails } from "./sample-client-details"
import { sampleRegistrationReceipt } from "./sample-registration-receipt"
import { RegistrationConsent } from "./registration-consent"
import { RegistrationDetails } from "./registration-details"
import { RegistrationContact } from "./registration-contact"
import { BookingType } from "./booking-type"
import { GroupBookingPreview } from "./group-booking-preview"
import { RegistrationReview } from "./registration-review"
import { useForm, type FieldErrors } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  GROUP_STEP_TITLES,
  individualWorkshopPrice,
  registrationFields,
  schema,
  STEPS,
  type FormValues,
} from "./registration-model"
import { useStepNavigation } from "@/app/_lib/use-step-navigation"
import {
  registrationDefaults,
  useRegistrationDraft,
} from "./registration-drafts"
import { RegistrationScrollPane } from "./registration-scroll-pane"
import { RegistrationFooter } from "./registration-footer"
import { useRegistrationStepMotion } from "./use-registration-step-motion"
import type { WorkshopAvailability } from "@/lib/workshop-availability"
import { RegistrationProgress } from "./registration-progress"

type Props = {
  slug: string
  price: Parameters<typeof individualWorkshopPrice>[0]
  workshopSessionId?: string
  intake?: IntakeConfig
  workshopTitle: string
  schedule: string
  venue: string
  phone?: string
  availability: WorkshopAvailability
  groupPreview?: GroupPreviewPricing
}

export function RegistrationForm(props: Props) {
  const {
    slug,
    workshopSessionId,
    intake,
    workshopTitle,
    schedule,
    venue,
    availability,
    phone,
    groupPreview,
  } = props
  const price = individualWorkshopPrice(props.price)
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
  const stepTitles = group ? GROUP_STEP_TITLES : STEPS.map(({ title }) => title)

  const {
    step: navigationStep,
    pending,
    next: advance,
    back,
    goTo,
  } = useStepNavigation(stepTitles.length, submitting)
  const step = locked && attempt.answers ? STEPS.length - 1 : navigationStep
  const showingGroup = group && step >= 2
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
    defaultValues: registrationDefaults(draftKey, Boolean(groupPreview)),
  })

  const draft = useRegistrationDraft(draftKey, Boolean(groupPreview), {
    watch,
    reset,
  })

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
      trigger(registrationFields(captured, group), { shouldFocus: true })
    )

  const changeBookingType = (nextGroup: boolean) => {
    if (nextGroup === group) return
    draft.switchType(nextGroup)
    setGroup(nextGroup)
  }

  const onInvalid = (fieldErrors: FieldErrors<FormValues>) =>
    focusInvalidStep(fieldErrors, STEPS, goTo, setFocus)

  const previewReceipt =
    groupPreview?.sampleConfirmation && !enabled && availability.canRegister
      ? sampleRegistrationReceipt(props, router.push)
      : undefined

  const onSubmit = async (values: FormValues) => {
    if (previewReceipt) {
      previewReceipt(
        { name: values.fullName, email: values.email, phone: values.phone },
        price
      )
      return
    }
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

  return (
    <form
      className="flex min-h-0 min-w-0 flex-col"
      noValidate
      onSubmit={(event) => {
        if (showingGroup || step < STEPS.length - 1) {
          event.preventDefault()
          if (!showingGroup) void next()
          return
        }
        void handleSubmit(onSubmit, onInvalid)(event)
      }}
    >
      <RegistrationProgress
        titles={stepTitles}
        step={step}
        headingRef={headingRef}
      />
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
            pricing={groupPreview}
            title={workshopTitle}
            schedule={schedule}
            venue={venue}
            phone={phone}
            step={group ? step : 0}
            setStep={goTo}
            onPreviewConfirm={previewReceipt}
            contact={{
              name: getValues("fullName"),
              email: getValues("email"),
              phone: getValues("phone"),
            }}
          />
        </div>
      )}
      <RegistrationScrollPane
        hidden={showingGroup}
        data-slot="registration-content"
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
                <RegistrationContact
                  register={register}
                  errors={errors}
                  onFillSample={
                    previewReceipt
                      ? () => reset(sampleClientDetails)
                      : undefined
                  }
                />
              </>
            )}

            {step === 1 && (
              <RegistrationDetails
                register={register}
                group={group}
                formControl={formControl}
                errors={errors}
                disabled={locked || submitting}
              />
            )}

            {step === 2 && (
              <>
                <RegistrationReview
                  values={getValues}
                  price={price}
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
      </RegistrationScrollPane>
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
              ? (!previewReceipt &&
                  (!enabled || (config.turnstileEnabled && !token))) ||
                submitting
              : pending || submitting || locked
          }
        />
      )}
    </form>
  )
}
