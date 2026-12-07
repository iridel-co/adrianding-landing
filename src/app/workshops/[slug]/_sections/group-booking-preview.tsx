"use client"

import { useState } from "react"
import { Mail, Phone, UserRound } from "lucide-react"
import { ReviewDetails } from "@/app/_components/review-details"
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

import {
  blank,
  examples,
  PersonFields,
  type Person,
} from "./group-booking-people"

export function GroupBookingPreview({ title }: { title: string }) {
  const [step, setStep] = useState(0)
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
  const complete = people.every(
    ({ name, email, phone }) =>
      name.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      phone.replace(/\D/g, "").length >= 7
  )

  return (
    <div className="space-y-5">
      <p className="text-muted-foreground text-sm">
        {step === 3 ? "Preview complete" : `Step ${step + 1} of 3`}
      </p>
      {step === 0 && (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            setStep(1)
          }}
        >
          <h3 className="text-lg font-semibold">Who’s registering?</h3>
          <PersonFields
            person={people[0]}
            update={(person) => update(0, person)}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPeople([examples[0], ...people.slice(1)])}
            >
              Fill sample details
            </Button>
            <Button type="submit" variant="brand">
              Continue
            </Button>
          </div>
        </form>
      )}
      {step === 1 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">People in your group</h3>
          <p className="text-sm">
            {count} {count === 1 ? "person" : "people"}, including you
          </p>
          <Accordion
            type="single"
            collapsible
            value={open}
            onValueChange={setOpen}
            className="space-y-2"
          >
            {people.slice(1).map((person, index) => (
              <AccordionItem
                key={index}
                value={String(index)}
                className="bg-brand/10 overflow-hidden rounded-lg border-0"
              >
                <AccordionTrigger className="data-[state=open]:bg-brand data-[state=open]:text-brand-foreground px-4 py-3 data-[state=open]:[&>svg]:text-white">
                  {person.name || `Attendee ${index + 2}`}
                </AccordionTrigger>
                <AccordionContent className="space-y-3 p-4">
                  <PersonFields
                    person={person}
                    update={(entry) => update(index + 1, entry)}
                  />
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setPeople(
                        people.filter((_, position) => position !== index + 1)
                      )
                      setOpen("")
                    }}
                  >
                    Remove attendee
                  </Button>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setPeople([...people, blank])
                setOpen(String(count - 1))
              }}
            >
              Add another person
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setPeople([people[0], ...examples.slice(1)])
                setOpen("")
              }}
            >
              Load sample group of five
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={() => setStep(0)}>
              Back
            </Button>
            <Button
              variant="brand"
              disabled={count < 2 || !complete}
              onClick={() => setStep(2)}
            >
              Review booking
            </Button>
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Review your booking</h3>
          <ReviewDetails
            items={[
              { label: "Point person", value: people[0].name, icon: UserRound },
              { label: "Email", value: people[0].email, icon: Mail },
              { label: "Mobile", value: people[0].phone, icon: Phone },
            ]}
          />
          <ul className="text-sm">
            {people.slice(1).map((person, index) => (
              <li key={index}>{person.name}</li>
            ))}
          </ul>
          <div className="space-y-1 border-t pt-4">
            <p>
              {title} · {count} seats
            </p>
            <p>
              {expired ? "Regular rate" : "Early Bird rate"}
              {discount > 0 && ` · ${discount * 100}% group discount`}
            </p>
            <p className="text-brand text-xl font-semibold">
              Booking total {total}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={() => setStep(1)}>
              Edit group
            </Button>
            <Button
              variant="outline"
              disabled={expired}
              onClick={() => {
                setExpired(true)
                setShowExpiry(true)
              }}
            >
              Simulate Early Bird ending
            </Button>
            <Button variant="brand" onClick={() => setStep(3)}>
              Confirm sample booking
            </Button>
          </div>
        </div>
      )}
      {step === 3 && (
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
          <Button variant="brand" onClick={() => setShowExpiry(false)}>
            Review updated total
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  )
}
