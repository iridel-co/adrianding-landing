import { z } from "zod"
import { registrationAnswersSchema } from "@/lib/registration"

const attendeeSchema = z.object({
  name: registrationAnswersSchema.shape.fullName,
  email: registrationAnswersSchema.shape.email,
  phone: registrationAnswersSchema.shape.phone,
})

export const blank = { name: "", email: "", phone: "" }
export const examples = [
  "Alex Reyes",
  "Mika Cruz",
  "Jo Santos",
  "Kai Ramos",
  "Sam Lim",
  "Bea Flores",
  "Jules Tan",
  "Pat Garcia",
  "Robin Sy",
  "Dani Villanueva",
].map((name, index) => ({
  name,
  email: `attendee${index + 1}@example.test`,
  phone: `0917123456${index}`,
}))

export type Person = typeof blank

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
