import { saveReceipt } from "@/app/_lib/handoff"
import type { Person } from "./group-booking-people"

export function sampleRegistrationReceipt(
  {
    slug,
    workshopSessionId,
    workshopTitle,
    schedule,
    venue,
  }: {
    slug: string
    workshopSessionId?: string
    workshopTitle: string
    schedule: string
    venue: string
  },
  navigate: (url: string) => void
) {
  if (!workshopSessionId) return undefined
  return (
    { name: fullName, email, phone }: Person,
    price: string,
    groupSize?: number
  ) => {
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
    navigate(
      `/workshops/${encodeURIComponent(slug)}/registered?bookingPreview=completed`
    )
  }
}
