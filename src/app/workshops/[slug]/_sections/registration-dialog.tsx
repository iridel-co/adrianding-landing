"use client"

import { useState } from "react"
import { GroupBookingPreview } from "./group-booking-preview"
import { workshopVenue } from "@/lib/public-workshops"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button, type ButtonProps } from "@/components/ui/button"
import type { Workshop } from "@/lib/workshops"
import { getWorkshopAvailability } from "@/lib/workshop-availability"
import { RegistrationForm } from "./registration-form"

type Props = {
  workshop: Workshop
  triggerLabel?: string
  variant?: ButtonProps["variant"]
  className?: string
  tabIndex?: number
  groupPreview?: boolean
}

/**
 * Owns the registration trigger and modal, sharing the workshop availability
 * snapshot with the form and using its slug for the confirmation route.
 */
export function RegistrationDialog({
  workshop,
  triggerLabel = "Register now",
  variant = "brand",
  className,
  tabIndex,
  groupPreview = false,
}: Props) {
  const [group, setGroup] = useState(false)
  const availability = getWorkshopAvailability(workshop)
  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) setGroup(false)
      }}
    >
      <DialogTrigger asChild disabled={!availability.canRegister}>
        <Button
          variant={variant}
          size="lg"
          className={className}
          tabIndex={tabIndex}
        >
          {availability.canRegister ? triggerLabel : availability.label}
        </Button>
      </DialogTrigger>
      <DialogContent
        onInteractOutside={(event) => {
          if (
            (event.target as Element | null)?.closest(
              "[data-slot=toast-container]"
            )
          )
            event.preventDefault()
        }}
        className="max-h-[90dvh] w-[calc(100%-2rem)] min-w-0 gap-6 overflow-x-hidden overflow-y-auto p-6 sm:max-w-2xl sm:p-10"
      >
        <DialogHeader className="gap-3">
          <DialogTitle className="text-3xl font-semibold tracking-tight">
            Reserve your seat
          </DialogTitle>
          <DialogDescription className="text-base">
            {workshop.intake?.enabled && workshop.workshopSessionId
              ? "Complete your details to submit your registration."
              : "Preview the registration form. Online registration is currently unavailable."}
          </DialogDescription>
        </DialogHeader>
        {groupPreview && (
          <div
            role="group"
            aria-label="Booking type"
            className="flex flex-wrap gap-2"
          >
            <Button
              variant={group ? "outline" : "brand"}
              aria-pressed={!group}
              onClick={() => setGroup(false)}
            >
              Just myself
            </Button>
            <Button
              variant={group ? "brand" : "outline"}
              aria-pressed={group}
              onClick={() => setGroup(true)}
            >
              A group
            </Button>
          </div>
        )}
        {group ? (
          <GroupBookingPreview title={workshop.title} />
        ) : (
          <RegistrationForm
            slug={workshop.slug}
            price={workshop.price}
            workshopSessionId={workshop.workshopSessionId}
            intake={workshop.intake}
            workshopTitle={workshop.title}
            schedule={workshop.schedule}
            venue={workshopVenue(workshop.venue, workshop.city)}
            availability={availability}
            phone={workshop.contactPhone}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
