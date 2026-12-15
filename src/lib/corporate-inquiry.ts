import { z } from "zod"

export const trainingDurations = {
  keynote: "Keynote (1 hour)",
  pocket: "Pocket (2 hours)",
  half_day: "Half day (3–4 hours)",
  full_day: "Full day (8 hours)",
  two_days: "Two days (16 hours)",
}
export const trainingDurationSchema = z.enum(
  Object.keys(trainingDurations) as (keyof typeof trainingDurations)[],
  { error: "Select a preferred training duration." }
)
const requiredText = (max: number, min = 2, message?: string) =>
  z.string().trim().min(min, message).max(max)
const optionalText = (max: number, message?: string) =>
  z.string().trim().max(max, message).optional()
const optionalDate = z.union([z.iso.date(), z.literal("")]).optional()

export const corporateInquiryFieldsSchema = z.strictObject({
  fullName: requiredText(200, 2, "Please enter your full name."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .pipe(z.email({ message: "Enter a valid work email." })),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^\+?[0-9 ().-]+$/, "Enter a contact number.")
    .refine((value) => {
      const digits = value.replace(/\D/g, "").length
      return digits >= 7 && digits <= 15
    }, "Enter a contact number with 7 to 15 digits."),
  consent: z.literal(true, { message: "You need to agree to continue." }),
  company: requiredText(200, 2, "Which company?"),
  role: requiredText(200, 2, "Your role or title."),
  program: requiredText(200, 1),
  attendees: requiredText(100, 1),
  venue: requiredText(300, 2, "Where would this run?"),
  context: optionalText(5000, "Use 5,000 characters or fewer."),
  alsoInterested: z.array(requiredText(200, 1)).max(20).default([]),
})

const dateFields = z.object({
  targetDateFrom: optionalDate,
  targetDateTo: optionalDate,
  targetDateText: optionalText(200),
})

const optionalContactFields = {
  fullName: z
    .string()
    .trim()
    .max(200)
    .refine(
      (value) => value.length !== 1,
      "Enter at least two characters for the contact person."
    )
    .optional(),
  email: z
    .string()
    .trim()
    .pipe(
      z.union([corporateInquiryFieldsSchema.shape.email, z.literal("")], {
        error: "Enter a valid work email.",
      })
    )
    .optional(),
  phone: z
    .string()
    .trim()
    .pipe(
      z.union([corporateInquiryFieldsSchema.shape.phone, z.literal("")], {
        error: "Enter a contact number with 7 to 15 digits.",
      })
    )
    .optional(),
}

export const corporateInquiryFormFieldsSchema =
  corporateInquiryFieldsSchema.extend(optionalContactFields)

function validateDates(
  input: z.infer<typeof dateFields>,
  context: z.RefinementCtx
) {
  if (input.targetDateFrom && input.targetDateText) {
    context.addIssue({
      code: "custom",
      path: ["targetDateText"],
      message: "Choose picked dates or a rough date description.",
    })
  }
  if (!input.targetDateFrom && !input.targetDateText) {
    context.addIssue({
      code: "custom",
      path: ["targetDateFrom"],
      message: "Enter a start date or a rough date description.",
    })
  }
  if (input.targetDateTo && !input.targetDateFrom) {
    context.addIssue({
      code: "custom",
      path: ["targetDateFrom"],
      message: "An end date needs a start date.",
    })
  }
  if (
    input.targetDateFrom &&
    input.targetDateTo &&
    input.targetDateTo < input.targetDateFrom
  ) {
    context.addIssue({
      code: "custom",
      path: ["targetDateTo"],
      message: "End date cannot precede start date.",
    })
  }
}

export const corporateInquiryDatesSchema = dateFields.superRefine(validateDates)
const legacyAnswers = corporateInquiryFieldsSchema.extend(dateFields.shape)
const revisedAnswers = legacyAnswers.omit({ program: true }).extend({
  ...optionalContactFields,
  schemaVersion: z.literal(2),
  programs: z
    .array(requiredText(200, 1))
    .min(1)
    .max(20)
    .refine(
      (values) => new Set(values).size === values.length,
      "Choose each programme once."
    ),
  duration: trainingDurationSchema,
})
export const corporateInquiryAnswersSchema = z.union([
  legacyAnswers.superRefine(validateDates),
  revisedAnswers.superRefine(validateDates),
])
export const corporateInquiryV2AnswersSchema =
  revisedAnswers.superRefine(validateDates)

export function corporateInquirySubmissionSchema(requireToken: boolean) {
  const request = {
    website: z
      .string()
      .max(200)
      .refine((value) => value === "")
      .default(""),
    turnstileToken: z
      .string()
      .min(requireToken ? 1 : 0)
      .max(2048),
  }
  return z.union([
    legacyAnswers.extend(request).superRefine(validateDates),
    revisedAnswers.extend(request).superRefine(validateDates),
  ])
}

export const corporateInquiryRequestSchema =
  corporateInquirySubmissionSchema(true)

export function inquiryProgrammeDetails(answers: CorporateInquiryAnswers) {
  if ("programs" in answers) {
    const [program, ...alsoInterested] = answers.programs
    return { program, alsoInterested, duration: answers.duration }
  }
  return {
    program: answers.program,
    alsoInterested: answers.alsoInterested,
    duration: undefined,
  }
}
export const corporateInquiryKeySchema = z
  .uuidv4()
  .transform((value) => value.toLowerCase())
export const corporateInquiryAcceptedSchema = z.strictObject({
  accepted: z.literal(true),
})
export const corporateInquiryErrorSchema = z.object({ error: z.string() })

export type CorporateInquiryAnswers = z.infer<
  typeof corporateInquiryAnswersSchema
>
export type CorporateInquiryRequest = z.input<
  typeof corporateInquiryRequestSchema
>
export type CorporateDateSelection =
  | { mode: "pick"; from: string; to: string }
  | { mode: "text"; text: string }

export function corporateInquiryDates(selection: CorporateDateSelection) {
  return selection.mode === "pick"
    ? { targetDateFrom: selection.from, targetDateTo: selection.to }
    : { targetDateText: selection.text }
}
