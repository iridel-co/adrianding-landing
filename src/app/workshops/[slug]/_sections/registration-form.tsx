"use client"

import { prepareGroupBooking, type Person } from "./group-booking-people"
import type { GroupBookingPricing } from "./workshop-prices"
import { focusInvalidStep } from "@/app/_lib/focus-invalid-step"
import { FormErrorToast } from "@/app/_components/form-error-toast"

import { useEffect, useId, useRef, useState } from "react"
import { Turnstile } from "@/app/_components/turnstile"
import { groupRegistrationAnswersSchema } from "@/lib/registration"
import type { IntakeConfig } from "@/lib/intake"
import { RegistrationConsent } from "./registration-consent"
import { RegistrationDetails } from "./registration-details"
import { RegistrationContact } from "./registration-contact"
import { BookingType } from "./booking-type"
import { GroupBooking } from "./group-booking"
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
import { useWorkshopSubmission } from "./use-workshop-submission"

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
  groupPricing?: GroupBookingPricing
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
    groupPricing,
  } = props
  const price = individualWorkshopPrice(props.price)
  const [groupSelected, setGroup] = useState(false)
  const consentId = useId()
  const draftKey = workshopSessionId ?? slug
  const enabled = Boolean(
    intake?.enabled && workshopSessionId && availability.canRegister
  )
  const config: IntakeConfig = {
    origin: intake?.origin ?? "",
    siteKey: intake?.siteKey ?? "",
    enabled,
    turnstileEnabled: intake?.turnstileEnabled ?? true,
  }
  const { attempt, canSubmit, setToken, resetKey, submitRegistration } =
    useWorkshopSubmission(config, {
      slug,
      workshopSessionId,
      workshopTitle,
      schedule,
      venue,
      price,
    })
  const { submitting, locked } = attempt
  const savedGroup = locked
    ? groupRegistrationAnswersSchema.safeParse(attempt.answers).data
    : undefined
  const group = Boolean(savedGroup) || groupSelected
  const stepTitles = group ? GROUP_STEP_TITLES : STEPS.map(({ title }) => title)

  const {
    step: navigationStep,
    pending,
    next: advance,
    back,
    goTo,
  } = useStepNavigation(stepTitles.length, submitting)
  const step =
    locked && attempt.answers ? stepTitles.length - 1 : navigationStep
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
    defaultValues: registrationDefaults(draftKey, Boolean(groupPricing)),
  })

  const draft = useRegistrationDraft(draftKey, Boolean(groupPricing), {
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

  const startOver =
    locked && attempt.error && !submitting
      ? () => {
          attempt.startOver()
          goTo(0)
        }
      : undefined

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

  const onSubmit = (values: FormValues) =>
    submitRegistration({ ...values, workshopSessionId }, values, draft.clear)

  const confirmGroup = async (people: Person[]) => {
    if (savedGroup) {
      await submitRegistration(
        savedGroup,
        savedGroup.pointPerson,
        draft.clear,
        savedGroup.participants.length + 1
      )
      return
    }
    if (!(await trigger("consent", { shouldFocus: true }))) return
    const parsed = prepareGroupBooking(workshopSessionId, getValues(), people)
    if (!parsed.success) {
      setError("root", {
        message: parsed.error.issues[0]?.message ?? "Check the group details.",
      })
      return
    }
    setError("root", { message: "" })
    await submitRegistration(
      parsed.data,
      parsed.data.pointPerson,
      draft.clear,
      people.length + 1
    )
  }

  const verification = enabled &&
    config.turnstileEnabled &&
    intake?.siteKey && (
      <Turnstile
        siteKey={intake.siteKey}
        action="workshop-registration"
        onToken={setToken}
        resetKey={resetKey}
      />
    )
  const consent = (
    <RegistrationConsent
      consentId={consentId}
      error={errors.consent?.message}
      registration={register("consent")}
    />
  )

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
      {groupPricing && (
        <div
          ref={showingGroup ? paneRef : undefined}
          hidden={!showingGroup}
          className={showingGroup ? "mt-4 flex min-h-0 flex-col" : undefined}
        >
          <GroupBooking
            pricing={groupPricing}
            title={workshopTitle}
            schedule={schedule}
            venue={venue}
            phone={phone}
            step={group ? step : 0}
            setStep={goTo}
            onConfirm={confirmGroup}
            onStartOver={startOver}
            confirmationControls={
              <>
                {!locked && consent}
                {verification}
              </>
            }
            savedPeople={
              savedGroup && [
                { name: "", email: "", phone: "" },
                ...savedGroup.participants.map(({ fullName, ...person }) => ({
                  ...person,
                  name: fullName,
                })),
              ]
            }
            locked={locked}
            submitting={submitting}
            canSubmit={canSubmit}
            contact={{
              name: savedGroup?.pointPerson.fullName ?? getValues("fullName"),
              email: savedGroup?.pointPerson.email ?? getValues("email"),
              phone: savedGroup?.pointPerson.phone ?? getValues("phone"),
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
                {groupPricing && (
                  <BookingType group={group} onChange={changeBookingType} />
                )}
                <RegistrationContact register={register} errors={errors} />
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

            {step === 2 && !group && (
              <>
                <RegistrationReview
                  values={getValues}
                  price={price}
                  workshopTitle={workshopTitle}
                  schedule={schedule}
                  venue={venue}
                />
                {consent}
              </>
            )}
          </div>
        </fieldset>
        {step === 2 && !group && verification}
        {!availability.canRegister && (
          <p role="alert" className="text-destructive mt-6 text-sm">
            {availability.label}. Registration cannot be completed for this
            date.
          </p>
        )}
      </RegistrationScrollPane>
      <FormErrorToast message={attempt.error || errors.root?.message} />
      {!showingGroup && (
        <RegistrationFooter
          phone={phone}
          onBack={step > 0 ? back : undefined}
          onStartOver={startOver}
          backDisabled={pending || submitting || locked}
          final={step === STEPS.length - 1}
          pending={pending}
          submitting={submitting}
          disabled={
            step === STEPS.length - 1
              ? !canSubmit || submitting
              : pending || submitting || locked
          }
        />
      )}
    </form>
  )
}
