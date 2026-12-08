import "server-only"

import type {
  PublicSession,
  PublicWorkshop,
  PublicWorkshopDetail,
} from "./public-content"
import { workshopSubmissionsDisabled } from "./workshop-booking-preview"

const examples = [
  {
    slug: "sample-early-bird-open",
    title: "Sample Workshop · Early Bird Open",
    id: "4ce39255-b154-4e33-81ea-a8a4041eeb01",
    endsInDays: 7,
  },
  {
    slug: "sample-early-bird-ended",
    title: "Sample Workshop · Early Bird Ended",
    id: "4ce39255-b154-4e33-81ea-a8a4041eeb02",
    endsInDays: -1,
  },
]

export function sampleWorkshops() {
  if (!workshopSubmissionsDisabled()) return []
  const todayInManila = new Date(Date.now() + 8 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10)
  const dateAfter = (days: number) =>
    new Date(Date.parse(todayInManila) + days * 86_400_000)
      .toISOString()
      .slice(0, 10)

  return examples.map(({ slug, title, id, endsInDays }) => {
    const date = dateAfter(30)
    const price = { centavos: 650_000, currency: "PHP", note: "" } as const
    const venue = {
      name: "Sample training venue",
      city: "Cebu City",
      mapUrl: null,
    }
    const session: PublicSession = {
      id,
      date,
      endDate: date,
      startTime: "09:00",
      endTime: "17:00",
      timezone: "Asia/Manila",
      venueName: venue.name,
      city: venue.city,
      venueMapUrl: venue.mapUrl,
      registrationCutoffAt: null,
      price,
      earlyBird: {
        centavos: 550_000,
        startsAt: `${dateAfter(-14)}T00:00:00+08:00`,
        endsAt: `${dateAfter(endsInDays)}T00:00:00+08:00`,
      },
      capacity: 24,
      seatsLeft: 18,
      status: "open",
      isRegistrationOpen: true,
    }
    const card: PublicWorkshop = {
      slug,
      title,
      summary: "Sample workshop for testing pricing and booking.",
      heroImage: null,
      tags: ["Sales"],
      defaultPrice: price,
      nextSession: session,
    }
    const detail: PublicWorkshopDetail = {
      ...card,
      courseCode: null,
      problem: "",
      intro: card.summary,
      audience: "Individual and group bookings",
      format: "In person",
      primerVideoUrl: null,
      primerBlurb: "",
      defaultVenue: venue,
      defaultCapacity: session.capacity,
      outcomes: [],
      curriculum: [],
      inclusions: [],
      whatToExpect: [],
      sessions: [session],
    }
    return { card, detail }
  })
}
