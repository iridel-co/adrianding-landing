"use client"

import { Trash2 } from "lucide-react"
import { useState } from "react"
import { RegistrationReview } from "./registration-review"
import { RegistrationAttendees } from "./registration-attendees"
import { RegistrationFooter } from "./registration-footer"
import { RegistrationContact } from "./registration-contact"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { blank, examples, type Person } from "./group-booking-people"

export function GroupBookingPreview({
  title,
  schedule,
  venue,
  phone,
  contact,
  step,
  setStep,
}: {
  title: string
  schedule: string
  venue: string
  phone?: string
  contact: Person
  step: number
  setStep: (step: number) => void
}) {
  const [confirmed, setConfirmed] = useState(false)
  const [people, setPeople] = useState([blank])
  const [open, setOpen] = useState("")
  const [expired, setExpired] = useState(false)
  const [showExpiry, setShowExpiry] = useState(false)
  const count = people.length
  const discount = count >= 10 ? 0.1 : count >= 5 ? 0.05 : 0
  const total = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  }).format((expired ? 6500 : 5500) * count * (1 - discount))
  const update = (index: number, person: Person) =>
    setPeople((current) =>
      current.map((entry, position) => (position === index ? person : entry))
    )
  const complete = people
    .slice(1)
    .every(
      ({ name, email, phone }) =>
        name.trim() &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
        phone.replace(/\D/g, "").length >= 7
    )

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {step === 1 && (
        <div className="mb-3 shrink-0 space-y-2">
          <p className="text-sm">
            {count} {count === 1 ? "person" : "people"}, including the point
            person
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setPeople([...people, blank])
                setOpen(String(count - 1))
              }}
            >
              Add another person
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setPeople([people[0], ...examples.slice(1)])
                setOpen("")
              }}
            >
              Load sample group of five
            </Button>
          </div>
        </div>
      )}
      {step === 1 && (
        <div
          className="min-h-0 min-w-0 space-y-4 overflow-x-hidden overflow-y-auto pb-1 [scrollbar-color:var(--muted-foreground)_transparent] [scrollbar-width:thin]"
          data-slot="group-booking-content"
        >
          <Accordion
            type="single"
            collapsible
            value={open}
            onValueChange={setOpen}
            className="w-full"
          >
            {people.slice(1).map((person, index) => (
              <AccordionItem
                key={index}
                value={String(index)}
                className="border-border/70"
              >
                <AccordionTrigger className="py-3 text-[1.0625rem]">
                  {person.name || `Attendee ${index + 2}`}
                </AccordionTrigger>
                <AccordionContent className="space-y-3">
                  <RegistrationContact
                    person={person}
                    update={(entry) => update(index + 1, entry)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setPeople(
                        people.filter((_, position) => position !== index + 1)
                      )
                      setOpen("")
                    }}
                  >
                    <Trash2 aria-hidden />
                    Remove attendee
                  </Button>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      )}
      {step === 2 && !confirmed && (
        <div
          className="min-h-0 min-w-0 space-y-4 overflow-x-hidden overflow-y-auto pb-1 [scrollbar-color:var(--muted-foreground)_transparent] [scrollbar-width:thin]"
          data-slot="group-booking-content"
        >
          <h3 className="text-lg font-semibold">Review your booking</h3>
          <RegistrationReview
            workshopTitle={title}
            schedule={schedule}
            venue={venue}
          />
          <RegistrationAttendees people={[contact, ...people.slice(1)]} />
          <Button
            type="button"
            variant="outline"
            disabled={expired}
            onClick={() => {
              setExpired(true)
              setShowExpiry(true)
            }}
          >
            Simulate Early Bird ending
          </Button>
        </div>
      )}
      {step > 0 && !confirmed && (
        <div className="shrink-0">
          <RegistrationFooter
            phone={phone}
            final={step === 2}
            disabled={step === 1 && (count < 2 || !complete)}
            onBack={() => setStep(step - 1)}
            onAction={() => {
              if (step === 1) setStep(2)
              else setConfirmed(true)
            }}
          />
        </div>
      )}
      {step === 2 && confirmed && (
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
