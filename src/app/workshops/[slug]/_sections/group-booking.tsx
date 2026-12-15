"use client"

import { Plus } from "lucide-react"
import type { GroupBookingPricing } from "./workshop-prices"
import { defaultGroupDiscounts } from "./workshop-prices"
import { useRef, useState, type ReactNode } from "react"
import { RegistrationReview } from "./registration-review"
import { RegistrationAttendees } from "./registration-attendees"
import { RegistrationScrollPane } from "./registration-scroll-pane"
import { RegistrationFooter } from "./registration-footer"
import { RegistrationAttendeeEditor } from "./registration-attendee-editor"
import { Button } from "@/components/ui/button"

import { attendeeErrors, blank, type Person } from "./group-booking-people"

export function GroupBooking({
  pricing,
  title,
  schedule,
  venue,
  phone,
  contact,
  step,
  setStep,
  onConfirm,
  onStartOver,
  confirmationControls,
  savedPeople,
  locked,
  submitting,
  canSubmit,
}: {
  pricing: GroupBookingPricing
  title: string
  schedule: string
  venue: string
  phone?: string
  contact: Person
  step: number
  setStep: (step: number) => void
  onConfirm: (participants: Person[]) => void
  onStartOver?: () => void
  confirmationControls: ReactNode
  savedPeople?: Person[]
  locked: boolean
  submitting: boolean
  canSubmit: boolean
}) {
  const [draftPeople, setPeople] = useState([blank])
  const people = savedPeople ?? draftPeople
  const [showErrors, setShowErrors] = useState(false)
  const content = useRef<HTMLDivElement>(null)
  const count = people.length
  const seatsLeft = pricing.seatsLeft ?? Infinity
  const tiers = pricing.groupDiscounts ?? defaultGroupDiscounts
  const tier = tiers.find(
    ({ minApplicants, maxApplicants }) =>
      count >= minApplicants &&
      (maxApplicants === null || count <= maxApplicants)
  )
  const discount = tier?.percent ?? 0
  const nextTier = tiers.find(
    ({ minApplicants }) => minApplicants > count && minApplicants <= seatsLeft
  )
  const remaining = nextTier ? nextTier.minApplicants - count : 0
  const currency = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
  const now = Date.now()
  const offer = pricing.earlyBird
  const earlyBird =
    offer && now >= Date.parse(offer.startsAt) && now < Date.parse(offer.endsAt)
  const rate = earlyBird ? offer.centavos : pricing.regular
  const subtotal = rate * count
  const total = currency.format(
    Math.round((subtotal * (100 - discount)) / 100) / 100
  )
  const update = (index: number, person: Person) =>
    setPeople((current) =>
      current.map((entry, position) => (position === index ? person : entry))
    )
  const validation = people.slice(1).map(attendeeErrors)
  const continueToReview = () => {
    const firstInvalid = validation.findIndex(
      (errors) => Object.keys(errors).length > 0
    )
    if (firstInvalid === -1) {
      setStep(3)
      return
    }
    setShowErrors(true)
    requestAnimationFrame(() =>
      content.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus()
    )
  }

  return (
    <div ref={content} className="flex min-h-0 flex-1 flex-col">
      {step === 2 && (
        <>
          <RegistrationScrollPane
            className="space-y-4 pb-1"
            data-slot="group-booking-content"
          >
            <RegistrationAttendeeEditor
              contact={contact}
              people={people.slice(1)}
              errors={showErrors ? validation : []}
              onUpdate={(index, person) => update(index + 1, person)}
              onRemove={(index) =>
                setPeople((current) =>
                  current.filter((_, position) => position !== index + 1)
                )
              }
            />
          </RegistrationScrollPane>
          <div className="mt-3 flex shrink-0 flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={count >= seatsLeft}
              onClick={() => {
                setPeople([...people, blank])
                requestAnimationFrame(() =>
                  content.current
                    ?.querySelector<HTMLInputElement>(
                      "tbody tr:last-child input"
                    )
                    ?.focus()
                )
              }}
            >
              <Plus aria-hidden /> Add another person
            </Button>
            {discount > 0 && (
              <p role="status" className="text-brand self-center text-sm">
                Your group saves <strong>{discount}%</strong>.
                {tier && count > tier.minApplicants && nextTier && (
                  <>
                    {" "}
                    Add {remaining} more {remaining === 1 ? "person" : "people"}{" "}
                    for <strong>{nextTier.percent}% off</strong>.
                  </>
                )}
              </p>
            )}
          </div>
        </>
      )}
      {step === 3 && (
        <div
          className="flex min-h-0 flex-col gap-3 pb-1"
          data-slot="group-booking-content"
        >
          <div className="shrink-0">
            <RegistrationReview
              workshopTitle={title}
              schedule={schedule}
              venue={venue}
            />
          </div>
          <RegistrationAttendees people={[contact, ...people.slice(1)]} />
        </div>
      )}
      {step >= 2 && (
        <div className="shrink-0">
          {step === 2 && count < 2 && (
            <p role="status" className="text-muted-foreground mt-2 text-xs">
              Add at least one attendee to continue.
            </p>
          )}
          {step === 3 && (
            <dl className="border-border/60 bg-muted/30 my-2 space-y-1 rounded-xl border px-3 py-2">
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <dt>{earlyBird ? "Early Bird rate" : "Regular rate"}</dt>
                <dd className="tabular-nums">
                  {currency.format(rate / 100)} × {count} people
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-4 gap-y-2 border-t pt-1 font-semibold">
                <dt className="flex flex-wrap items-center gap-2">
                  <span>Estimated total</span>
                  {discount > 0 && (
                    <span className="bg-brand/10 text-brand rounded-full px-2 py-0.5 text-xs">
                      {discount}% off
                    </span>
                  )}
                </dt>
                <dd className="ml-auto text-right tabular-nums">
                  <div className="inline-flex items-baseline gap-1.5">
                    {discount > 0 && (
                      <s className="text-muted-foreground text-sm font-normal">
                        {currency.format(subtotal / 100)}
                      </s>
                    )}
                    <span className="text-brand">{total}</span>
                  </div>
                  <small className="text-muted-foreground block text-xs font-normal">
                    *Non-refundable
                  </small>
                </dd>
              </div>
            </dl>
          )}
          {step === 3 && (
            <div className="space-y-3">
              <p className="text-muted-foreground text-xs">
                Portal confirms the final total in the point person’s payment
                email.
              </p>
              {confirmationControls}
            </div>
          )}
          <RegistrationFooter
            phone={phone}
            final={step === 3}
            disabled={
              step === 2
                ? count < 2 || count > seatsLeft
                : !canSubmit || submitting
            }
            backDisabled={locked || submitting}
            submitting={submitting}
            onBack={() => setStep(step - 1)}
            onStartOver={onStartOver}
            onAction={() => {
              if (step === 2) continueToReview()
              else onConfirm(people.slice(1))
            }}
          />
        </div>
      )}
    </div>
  )
}
