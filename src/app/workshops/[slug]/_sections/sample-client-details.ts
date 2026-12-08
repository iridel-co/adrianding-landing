import type { FormValues } from "./registration-model"

export const sampleClientDetails = {
  fullName: "Alex Reyes",
  email: "alex@example.test",
  phone: "09171234567",
  occupation: "Sales manager",
  salaryRange: "Prefer not to say",
  city: "Cebu City",
} satisfies Partial<FormValues>
