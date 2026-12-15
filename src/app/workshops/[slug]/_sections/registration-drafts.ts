import { useEffect, useRef } from "react"
import type { DefaultValues, UseFormReturn } from "react-hook-form"
import type { FormValues } from "./registration-model"

// Keep unfinished registration details in memory when the dialog is reopened.
const drafts = new Map<string, DefaultValues<FormValues>>()

const emptyContact = {
  fullName: "",
  email: "",
  phone: "",
  occupation: "",
  city: "",
}

export function registrationDefaults(key: string, groupAvailable?: boolean) {
  return drafts.get(groupAvailable ? `booking:${key}:individual` : key)
}

export function useRegistrationDraft(
  key: string,
  groupAvailable: boolean | undefined,
  { watch, reset }: Pick<UseFormReturn<FormValues>, "watch" | "reset">
) {
  const active = useRef(groupAvailable ? `booking:${key}:individual` : key)
  useEffect(() => {
    const { unsubscribe } = watch((values) =>
      drafts.set(active.current, { ...values, consent: undefined })
    )
    return unsubscribe
  }, [watch])

  return {
    clear: () => drafts.delete(active.current),
    switchType: (group: boolean) => {
      const previous = drafts.get(active.current)
      active.current = `booking:${key}:${group ? "group" : "individual"}`
      const saved = drafts.get(active.current)
      const groupHasContact = saved?.fullName || saved?.email || saved?.phone
      const contact =
        group && !groupHasContact
          ? {
              fullName: previous?.fullName ?? "",
              email: previous?.email ?? "",
              phone: previous?.phone ?? "",
            }
          : saved
      reset({
        ...emptyContact,
        ...contact,
        consent: undefined,
      })
    },
  }
}
