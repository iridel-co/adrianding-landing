import {
  UserRound,
  Mail,
  Building2,
  BriefcaseBusiness,
  BookOpen,
  Layers,
  Users,
  CalendarDays,
  MapPin,
  Phone,
  Clock,
} from "lucide-react"
import { ReviewDetails } from "@/app/_components/review-details"
import type { FormValues } from "./inquiry-model"
import { trainingDurations } from "@/lib/corporate-inquiry"

export function CorporateInquiryReview({
  values,
}: {
  values: () => Omit<FormValues, "attendees" | "duration"> & {
    attendees: string
    duration?: FormValues["duration"]
  }
}) {
  const data = values()
  return (
    <ReviewDetails
      items={[
        { label: "Name", value: data.fullName || "—", icon: UserRound },
        { label: "Email", value: data.email || "—", icon: Mail },
        { label: "Contact number", value: data.phone || "—", icon: Phone },
        { label: "Company", value: data.company || "—", icon: Building2 },
        { label: "Role", value: data.role || "—", icon: BriefcaseBusiness },
        {
          label: "Programme",
          value: data.program || "—",
          icon: BookOpen,
          emphasis: true,
          section: "Training request",
        },
        {
          label: "Also interested in",
          value: (data.alsoInterested ?? []).join(", ") || "—",
          icon: Layers,
        },
        ...(data.duration
          ? [
              {
                label: "Training duration",
                value: trainingDurations[data.duration],
                icon: Clock,
              },
            ]
          : []),
        { label: "Attendees", value: data.attendees || "—", icon: Users },
        {
          label: "Target date",
          value: data.targetDate || "—",
          icon: CalendarDays,
        },
        { label: "Venue", value: data.venue || "—", icon: MapPin },
      ]}
    />
  )
}
