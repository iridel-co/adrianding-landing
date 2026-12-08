"use client"

import type { GroupPreviewPricing } from "./workshop-prices"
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
  workshop: Workshop & { pricing?: GroupPreviewPricing | null }
  triggerLabel?: string
  variant?: ButtonProps["variant"]
  className?: string
  tabIndex?: number
  groupPreview?: GroupPreviewPricing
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
  groupPreview,
}: Props) {
  const availability = getWorkshopAvailability(workshop)
  return (
    <Dialog>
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
        className={`top-[calc(50%+var(--nav-h)/2)] flex max-h-[calc(100dvh-var(--nav-h)-2rem)] w-[calc(100%-2rem)] min-w-0 flex-col gap-4 overflow-hidden p-4 sm:gap-6 sm:p-10 ${groupPreview ? "sm:max-w-3xl" : "sm:max-w-2xl"}`}
      >
        <DialogHeader className="shrink-0 gap-3">
          <DialogTitle className="text-3xl font-semibold tracking-tight">
            Reserve your seat
          </DialogTitle>
          <DialogDescription className="text-base">
            {groupPreview?.sampleConfirmation
              ? "Complete the form to see a sample confirmation."
              : groupPreview ||
                  (workshop.intake?.enabled && workshop.workshopSessionId)
                ? "Complete your details to submit your registration."
                : "Preview the registration form. Online registration is currently unavailable."}
          </DialogDescription>
        </DialogHeader>
        <RegistrationForm
          slug={workshop.slug}
          price={{ fallback: workshop.price, pricing: workshop.pricing }}
          workshopSessionId={workshop.workshopSessionId}
          intake={workshop.intake}
          workshopTitle={workshop.title}
          schedule={workshop.schedule}
          venue={workshopVenue(workshop.venue, workshop.city)}
          availability={availability}
          phone={workshop.contactPhone}
          groupPreview={groupPreview}
        />
      </DialogContent>
    </Dialog>
  )
}
