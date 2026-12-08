import type { WorkshopPrices } from "@/lib/workshop-view"

export type GroupPreviewPricing = WorkshopPrices & {
  seatsLeft?: number
  sampleConfirmation?: boolean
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
