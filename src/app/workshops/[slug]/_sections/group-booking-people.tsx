import { z } from "zod"
import {
  groupRegistrationAnswersSchema,
  registrationAnswersSchema,
} from "@/lib/registration"
import type { FormValues } from "./registration-model"

const attendeeSchema = z.object({
  name: registrationAnswersSchema.shape.fullName,
  email: registrationAnswersSchema.shape.email,
  phone: registrationAnswersSchema.shape.phone,
})

export const blank = { name: "", email: "", phone: "" }
export type Person = typeof blank

export function prepareGroupBooking(
  workshopSessionId: string | undefined,
  { fullName, email, phone, occupation, city }: FormValues,
  people: Person[]
) {
  return groupRegistrationAnswersSchema.safeParse({
    bookingType: "group",
    workshopSessionId,
    pointPerson: {
      fullName,
      email,
      phone,
      occupation: occupation || "N/A",
      city,
    },
    participants: people.map(({ name, ...person }) => ({
      ...person,
      fullName: name,
    })),
    consent: true,
  })
}

const attendeeMessages = {
  name: "Enter the attendee’s full name.",
  email: "Enter a valid email address for this attendee.",
  phone: "Enter a valid mobile number for this attendee.",
}

export function attendeeErrors(person: Person) {
  const result = attendeeSchema.safeParse(person)
  const errors: Partial<Record<keyof Person, string>> = {}
  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = issue.path[0] as keyof Person
      errors[field] ??= attendeeMessages[field]
    }
  }
  return errors
}
