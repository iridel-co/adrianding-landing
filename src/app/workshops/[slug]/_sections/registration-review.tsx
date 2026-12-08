import {
  BookOpen,
  CalendarDays,
  MapPin,
  UserRound,
  Mail,
  Phone,
  Tag,
} from "lucide-react"
import { ReviewDetails } from "@/app/_components/review-details"
import type { FormValues } from "./registration-model"

export function RegistrationReview({
  values,
  price,
  workshopTitle,
  schedule,
  venue,
}: {
  values?: <K extends keyof FormValues>(key: K) => FormValues[K]
  price?: string
  workshopTitle: string
  schedule: string
  venue: string
}) {
  return (
    <ReviewDetails
      items={[
        ...(values
          ? [
              {
                label: "Name",
                value: values("fullName") || "—",
                icon: UserRound,
              },
              { label: "Email", value: values("email") || "—", icon: Mail },
              {
                label: "Mobile number",
                value: values("phone") || "—",
                icon: Phone,
              },
            ]
          : []),
        {
          label: "Workshop",
          value: workshopTitle,
          icon: BookOpen,
          emphasis: true,
        },
        { label: "Schedule", value: schedule, icon: CalendarDays },
        { label: "Venue", value: venue, icon: MapPin },
        ...(price ? [{ label: "Rate", value: price, icon: Tag }] : []),
      ]}
    />
  )
}
