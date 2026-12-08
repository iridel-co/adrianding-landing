"use client"

import { Plus } from "lucide-react"
import type { GroupPreviewPricing } from "./workshop-prices"
import { useRef, useState } from "react"
import { RegistrationReview } from "./registration-review"
import { RegistrationAttendees } from "./registration-attendees"
import { RegistrationScrollPane } from "./registration-scroll-pane"
import { RegistrationFooter } from "./registration-footer"
import { RegistrationAttendeeEditor } from "./registration-attendee-editor"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import {
  attendeeErrors,
  blank,
  examples,
  type Person,
} from "./group-booking-people"

export function GroupBookingPreview({
  pricing,
  title,
  schedule,
  venue,
  phone,
  contact,
  step,
  setStep,
  onPreviewConfirm,
}: {
  pricing: GroupPreviewPricing
  title: string
  schedule: string
  venue: string
  phone?: string
  contact: Person
  step: number
  setStep: (step: number) => void
  onPreviewConfirm?: (person: Person, total: string, groupSize: number) => void
}) {
  const [confirmed, setConfirmed] = useState(false)
  const [people, setPeople] = useState([blank])
  const [showErrors, setShowErrors] = useState(false)
  const content = useRef<HTMLDivElement>(null)
  const [expired, setExpired] = useState(false)
  const [showExpiry, setShowExpiry] = useState(false)
  const count = people.length
  const seatsLeft = pricing.seatsLeft ?? Infinity
  const discount = count >= 10 ? 10 : count >= 5 ? 5 : 0
  const currency = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
  const now = Date.now()
  const offer = pricing.earlyBird
  const earlyBird =
    !expired &&
    offer &&
    now >= Date.parse(offer.startsAt) &&
    now < Date.parse(offer.endsAt)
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
      setStep(2)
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
      {step === 1 && (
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
          <div className="flex flex-wrap gap-2">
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
              <p
                role="status"
                className="text-muted-foreground self-center text-sm"
              >
                Your group saves <strong>{discount}%</strong>.
                {count >= 6 && count < 10 && seatsLeft >= 10 && (
                  <>
                    {" "}
                    Add {10 - count} more {count === 9 ? "person" : "people"}{" "}
                    for <strong>10% off</strong>.
                  </>
                )}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {[5, 10].map((size) => (
              <Button
                key={size}
                disabled={size > seatsLeft}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setPeople([people[0], ...examples.slice(1, size)])
                }}
              >
                Load sample group of {size === 5 ? "five" : size}
              </Button>
            ))}
          </div>
        </RegistrationScrollPane>
      )}
      {step === 2 && !confirmed && (
        <RegistrationScrollPane
          className="space-y-4 pb-1"
          data-slot="group-booking-content"
        >
          <h3 className="text-lg font-semibold">Review your booking</h3>
          <RegistrationReview
            workshopTitle={title}
            schedule={schedule}
            venue={venue}
          />
          <RegistrationAttendees people={[contact, ...people.slice(1)]} />
        </RegistrationScrollPane>
      )}
      {step === 3 && !confirmed && (
        <RegistrationScrollPane
          className="space-y-4 pb-1"
          data-slot="group-booking-content"
        >
          <dl className="border-border/60 bg-muted/30 space-y-3 rounded-xl border p-4">
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <dt>{earlyBird ? "Early Bird rate" : "Regular rate"}</dt>
              <dd className="tabular-nums">
                {currency.format(rate / 100)} × {count} people
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-2 border-t pt-3 font-semibold">
              <dt className="flex flex-wrap items-center gap-2">
                <span>Booking total</span>
                {discount > 0 && (
                  <span className="bg-brand/10 text-brand rounded-full px-2 py-0.5 text-xs">
                    {discount}% off
                  </span>
                )}
              </dt>
              <dd className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
                {discount > 0 && (
                  <s className="text-muted-foreground text-sm font-normal">
                    {currency.format(subtotal / 100)}
                  </s>
                )}
                <span className="text-brand">{total}</span>
              </dd>
            </div>
          </dl>
          {earlyBird && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setExpired(true)
                setShowExpiry(true)
              }}
            >
              Simulate Early Bird ending
            </Button>
          )}
        </RegistrationScrollPane>
      )}
      {step > 0 && !confirmed && (
        <div className="shrink-0">
          {step === 1 && count < 2 && (
            <p role="status" className="text-muted-foreground mt-2 text-xs">
              Add at least one attendee to continue.
            </p>
          )}
          <RegistrationFooter
            phone={phone}
            final={step === 3}
            disabled={step === 1 && (count < 2 || count > seatsLeft)}
            onBack={() => setStep(step - 1)}
            onAction={() => {
              if (step === 1) continueToReview()
              else if (step === 2) setStep(3)
              else if (onPreviewConfirm) onPreviewConfirm(contact, total, count)
              else setConfirmed(true)
            }}
          />
        </div>
      )}
      {step === 3 && confirmed && (
        <p role="status">
          Sample booking confirmed for {count} people. No registration was sent.
        </p>
      )}
      <Dialog open={showExpiry} onOpenChange={setShowExpiry}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Early Bird has ended</DialogTitle>
            <DialogDescription>
              Sorry, the offer ended while you were booking. Your updated total
              is {total}. Please review it before confirming.
            </DialogDescription>
          </DialogHeader>
          <Button
            type="button"
            variant="brand"
            onClick={() => setShowExpiry(false)}
          >
            Review updated total
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  )
}
