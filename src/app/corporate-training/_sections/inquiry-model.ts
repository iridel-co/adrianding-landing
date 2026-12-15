import { z } from "zod"
import type { PublicProgram } from "@/lib/public-content"
import {
  corporateInquiryFormFieldsSchema,
  corporateInquiryDates,
  corporateInquiryV2AnswersSchema,
  trainingDurationSchema,
  type CorporateDateSelection,
} from "@/lib/corporate-inquiry"

export const UNSURE_PROGRAM = "Not sure yet — help us scope it"

export const ATTENDEE_BANDS = [
  "1 – 15",
  "16 – 30",
  "31 – 50",
  "51 – 100",
  "More than 100",
] as const

export const schema = corporateInquiryFormFieldsSchema.extend({
  duration: trainingDurationSchema,
  program: z
    .string({ error: "Select at least one programme." })
    .trim()
    .min(1, "Select at least one programme.")
    .max(200),
  attendees: z.enum(ATTENDEE_BANDS, { message: "Roughly how many people?" }),
  targetDate: z
    .string()
    .trim()
    .min(2, "Even a rough month helps us hold a date.")
    .max(200),
  alsoInterested: z.array(z.string().trim().min(1).max(200)).max(20).optional(),
})

export const createSchema = (
  programs: Pick<PublicProgram, "slug" | "title">[]
) =>
  schema.superRefine((value, ctx) => {
    const slugs = new Set(programs.map((program) => program.slug))
    if (value.program !== UNSURE_PROGRAM && !slugs.has(value.program)) {
      ctx.addIssue({
        code: "custom",
        path: ["program"],
        message: "Pick a current programme.",
      })
    }
    if (
      value.alsoInterested?.some(
        (slug) => !slugs.has(slug) || slug === value.program
      )
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["alsoInterested"],
        message: "Pick current programmes.",
      })
    }
  })

export type FormValues = z.infer<typeof schema>

export function prepareInquiry(
  { targetDate: _targetDate, program, alsoInterested, ...fields }: FormValues,
  programmes: Pick<PublicProgram, "slug" | "title">[],
  dates: CorporateDateSelection
) {
  const titles = [program, ...(alsoInterested ?? [])].flatMap((slug) => {
    if (slug === UNSURE_PROGRAM) return [slug]
    const match = programmes.find((item) => item.slug === slug)
    return match ? [match.title] : []
  })
  return corporateInquiryV2AnswersSchema.safeParse({
    ...fields,
    schemaVersion: 2,
    programs: [...new Set(titles)],
    ...corporateInquiryDates(dates),
  })
}

export const STEPS: { title: string; fields: (keyof FormValues)[] }[] = [
  { title: "Your details", fields: ["fullName", "email", "phone"] },
  { title: "Your company", fields: ["company", "role"] },
  {
    title: "Your programme",
    fields: [
      "program",
      "alsoInterested",
      "duration",
      "attendees",
      "targetDate",
      "venue",
      "context",
    ],
  },
  { title: "Confirm", fields: ["consent"] },
]

export function toggleSignatureProgramme(
  primary: string,
  extra: string[],
  slug: string
) {
  if (slug === UNSURE_PROGRAM)
    return { primary: primary === slug ? "" : slug, extra: [] }
  const selected = [primary, ...extra].filter(
    (value) => value && value !== UNSURE_PROGRAM
  )
  const [nextPrimary = "", ...nextExtra] = selected.includes(slug)
    ? selected.filter((value) => value !== slug)
    : [...selected, slug]
  return { primary: nextPrimary, extra: nextExtra }
}
