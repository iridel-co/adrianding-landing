import { workshopSubmissionsDisabled } from "@/lib/workshop-booking-preview"
import { getIntakeConfig } from "@/lib/intake-config"
import type { Metadata } from "next"
import { SiteNavbar } from "@/app/_components/site-navbar"
import { SiteFooter } from "@/app/_components/site-footer"
import { SupportBand } from "@/app/_components/support-band"
import {
  getPublicTestimonials,
  getPublicWorkshop,
  getPublicWorkshops,
} from "@/lib/public-api"
import { workshopView } from "@/lib/workshop-view"
import { WorkshopHero } from "./_sections/hero"
import { WorkshopOverview } from "./_sections/overview"
import { WorkshopProof } from "./_sections/proof"
import { WorkshopDetails } from "./_sections/details"
import { WorkshopTestimonials } from "./_sections/testimonials"
import { WorkshopFaq } from "./_sections/faq"
import { TeamCta } from "./_sections/team-cta"
import { RegisterCta } from "./_sections/register-cta"
import { PastCta } from "./_sections/past-cta"
import { StickyRegisterBar } from "./_sections/sticky-register-bar"

type Params = {
  params: Promise<{ slug: string }>
  searchParams?: Promise<{ session?: string; bookingPreview?: string }>
}
export async function generateStaticParams() {
  return (await getPublicWorkshops()).map((workshop) => ({
    slug: workshop.slug,
  }))
}
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const workshop = await getPublicWorkshop((await params).slug)
  const title = `${workshop.title} — Coach Adrian Ding`
  return {
    title,
    description: workshop.summary,
    openGraph: { title, description: workshop.summary, type: "website" },
  }
}
export default async function WorkshopPage({ params, searchParams }: Params) {
  const { slug } = await params
  const [content, testimonials] = await Promise.all([
    getPublicWorkshop(slug),
    getPublicTestimonials(),
  ])
  const sampleConfirmation = workshopSubmissionsDisabled()
  const config = getIntakeConfig()
  if (sampleConfirmation) config.enabled = false
  const query = await searchParams
  const workshop = workshopView(
    content,
    "0920 900 7709",
    config,
    query?.session,
    content.sessions.length === 0 && !content.lastSession
      ? (await getPublicWorkshops()).find((item) => item.slug === slug)
          ?.lastSession
      : undefined
  )
  const previewMode = process.env.GROUP_BOOKING_PREVIEW
  const groupPreview =
    !config.enabled &&
    workshop.pricing &&
    (sampleConfirmation ||
      previewMode === "all" ||
      ((previewMode === "1" || process.env.NODE_ENV === "development") &&
        query?.bookingPreview === "group"))
      ? {
          ...workshop.pricing,
          sampleConfirmation,
          seatsLeft: workshop.seatsTotal ? workshop.seatsLeft : undefined,
        }
      : undefined
  return (
    <>
      <SiteNavbar />
      <main>
        <WorkshopHero workshop={workshop} />
        <WorkshopOverview workshop={workshop} groupPreview={groupPreview} />
        <WorkshopProof completed={workshop.status === "past"} />
        <WorkshopDetails workshop={workshop} />
        <WorkshopTestimonials
          testimonials={testimonials.filter(
            (item) => item.workshop?.slug === slug
          )}
        />
        {workshop.status !== "past" && <WorkshopFaq />}
        {workshop.status === "past" ? (
          <PastCta workshop={workshop} />
        ) : (
          <RegisterCta workshop={workshop} groupPreview={groupPreview} />
        )}
        <TeamCta />
        {workshop.status !== "past" && <SupportBand />}
      </main>
      <SiteFooter />
      {workshop.status === "open" && (
        <StickyRegisterBar workshop={workshop} groupPreview={groupPreview} />
      )}
    </>
  )
}
