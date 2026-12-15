import type { WorkshopPrices } from "@/lib/workshop-view"

export const defaultGroupDiscounts = [
  { id: "small_group", minApplicants: 5, maxApplicants: 9, percent: 5 },
  { id: "big_group", minApplicants: 10, maxApplicants: null, percent: 10 },
]

export type GroupBookingPricing = WorkshopPrices & {
  seatsLeft?: number
}

export function individualWorkshopPrice({
  fallback,
  pricing,
}: {
  fallback: string
  pricing?: WorkshopPrices | null
}) {
  const offer = pricing?.earlyBird
  const now = Date.now()
  if (
    !offer ||
    now < Date.parse(offer.startsAt) ||
    now >= Date.parse(offer.endsAt)
  )
    return fallback
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(offer.centavos / 100)
}
