import {
  BookOpen,
  BriefcaseBusiness,
  Mail,
  Phone,
  UserRound,
} from "lucide-react"
import type { ReactNode } from "react"
import { ReviewDetails } from "@/app/_components/review-details"
import type { FormValues } from "./registration-model"

export function RegistrationReview({
  values,
  price,
  workshopTitle,
  schedule,
  venue,
  children,
}: {
  values?: <K extends keyof FormValues>(key: K) => FormValues[K]
  price?: string
  workshopTitle: string
  schedule: string
  venue: string
  children?: ReactNode
}) {
  return (
    <div className="border-border/60 bg-muted/30 flex min-h-0 flex-col rounded-xl border p-3 sm:p-4">
      <div className="flex shrink-0 items-start gap-2">
        <BookOpen aria-hidden className="text-brand mt-1 size-4 shrink-0" />
        <div className="flow-root min-w-0 flex-1 [overflow-wrap:anywhere]">
          {price && (
            <div className="float-right ml-3 text-right leading-none">
              <span className="text-brand text-sm leading-none font-semibold whitespace-nowrap tabular-nums">
                {price.startsWith("₱") ? (
                  <>
                    <span className="mr-[.06em] [font-family:Segoe_UI,Arial,sans-serif] font-normal">
                      ₱
                    </span>
                    {price.slice(1)}
                  </>
                ) : (
                  price
                )}
              </span>
              <p className="text-muted-foreground mt-0.5 text-[10px] leading-tight">
                *Non-refundable
              </p>
            </div>
          )}
          <p className="text-muted-foreground text-xs">Workshop</p>
          <h3 className="text-base font-semibold">{workshopTitle}</h3>
          <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
            <span className="block">{schedule}</span>
            <span className="block">{venue}</span>
          </p>
        </div>
      </div>
      {(children || values) && (
        <div className="border-border/60 mt-4 flex min-h-0 flex-col border-t pt-3">
          <h3 className="mb-3 shrink-0 text-sm font-semibold">
            Registrant details
          </h3>
          {children}
          {values && (
            <ReviewDetails
              bare
              items={[
                {
                  label: "Name",
                  value: values("fullName") || "—",
                  icon: UserRound,
                },
                {
                  label: "Occupation / role",
                  value: values("occupation") || "N/A",
                  icon: BriefcaseBusiness,
                },
                {
                  label: "Mobile number",
                  value: values("phone") || "—",
                  icon: Phone,
                },
                { label: "Email", value: values("email") || "—", icon: Mail },
              ]}
            />
          )}
        </div>
      )}
    </div>
  )
}
