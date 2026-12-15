import { useState } from "react"
import { useRouter } from "next/navigation"
import { useIntake } from "@/app/_lib/use-intake"
import { saveReceipt } from "@/app/_lib/handoff"
import { registrationAcceptedSchema } from "@/lib/registration"
import type { IntakeConfig } from "@/lib/intake"

type WorkshopReceiptDetails = {
  slug: string
  workshopSessionId?: string
  workshopTitle: string
  schedule: string
  venue: string
  price: string
}

export function useWorkshopSubmission(
  config: IntakeConfig,
  details: WorkshopReceiptDetails
) {
  const router = useRouter()
  const attempt = useIntake(
    "registration",
    config,
    details.workshopSessionId ?? details.slug
  )
  const [token, setToken] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)
  const canSubmit =
    config.enabled && (!config.turnstileEnabled || Boolean(token))

  async function submitRegistration(
    answers: Record<string, unknown>,
    {
      fullName,
      email,
      phone,
    }: { fullName: string; email: string; phone: string },
    clearDraft: () => void,
    groupSize?: number
  ) {
    const { workshopSessionId, slug } = details
    if (!canSubmit || !workshopSessionId || attempt.submitting) return
    let completed = false
    try {
      const result = await attempt.submit(answers, token ?? "", "")
      const accepted = registrationAcceptedSchema.safeParse(result)
      if (!accepted.success) return
      completed = true
      clearDraft()
      saveReceipt({
        ...details,
        workshopSessionId,
        kind: "workshop",
        accepted: true,
        price: groupSize ? "See payment email" : details.price,
        groupSize,
        fullName,
        email,
        phone,
        result: accepted.data,
      })
      router.push(`/workshops/${encodeURIComponent(slug)}/registered`)
    } finally {
      setToken(null)
      if (!completed) setResetKey((value) => value + 1)
    }
  }

  return { attempt, canSubmit, setToken, resetKey, submitRegistration }
}
