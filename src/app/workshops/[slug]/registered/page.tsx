import { SiteNavbar } from "@/app/_components/site-navbar"
import { SiteFooter } from "@/app/_components/site-footer"
import { SupportBand } from "@/app/_components/support-band"
import { getPublicWorkshop } from "@/lib/public-api"
import { workshopView } from "@/lib/workshop-view"
import { RegisteredReceipt } from "./_sections/receipt"

import { workshopSubmissionsDisabled } from "@/lib/workshop-booking-preview"

export const metadata = {
  title: "Workshop registration — Coach Adrian Ding",
  robots: { index: false, follow: false },
}
export default async function WorkshopRegisteredPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ bookingPreview?: string }>
}) {
  const sampleConfirmation =
    workshopSubmissionsDisabled() &&
    (await searchParams).bookingPreview === "completed"
  const { slug } = await params
  const content = await getPublicWorkshop(slug)
  const workshop = workshopView(content, "0920 900 7709")
  return (
    <>
      <SiteNavbar />
      <main>
        {sampleConfirmation && (
          <p role="status" className="bg-muted px-6 py-3 text-center text-sm">
            Sample booking. No registration or email was sent.
          </p>
        )}
        <RegisteredReceipt
          workshop={workshop}
          sampleConfirmation={sampleConfirmation}
        />
        <SupportBand
          heading="Questions about your registration?"
          blurb="Contact the team for registration and payment questions."
        />
      </main>
      <SiteFooter />
    </>
  )
}
