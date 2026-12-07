import { saveReceipt } from "@/app/_lib/handoff"
import type { Person } from "./group-booking-people"

export function sampleRegistrationReceipt(
  slug: string,
  workshopSessionId: string,
  workshopTitle: string,
  schedule: string,
  venue: string,
  price: string,
  { name: fullName, email, phone }: Person,
  groupSize?: number
) {
  saveReceipt({
    kind: "workshop",
    slug,
    workshopSessionId,
    workshopTitle,
    schedule,
    venue,
    price,
    fullName,
    groupSize,
    email,
    phone,
    accepted: true,
    sample: true,
    result: { accepted: true },
  })
  return `/workshops/${encodeURIComponent(slug)}/registered?bookingPreview=completed`
}
