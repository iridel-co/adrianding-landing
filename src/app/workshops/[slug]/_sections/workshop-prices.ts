import type { WorkshopPrices } from "@/lib/workshop-view"

export type GroupPreviewPricing = WorkshopPrices & {
  seatsLeft?: number
  sampleConfirmation?: boolean
}
