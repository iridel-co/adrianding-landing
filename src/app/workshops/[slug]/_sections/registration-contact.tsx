import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormField } from "@/app/_components/form-field"
import type { FieldErrors, UseFormRegister } from "react-hook-form"
import type { Person } from "./group-booking-people"
import type { FormValues } from "./registration-model"

const fields = [
  {
    field: "fullName",
    key: "name",
    label: "Full name",
    type: "text",
    autoComplete: "name",
    placeholder: "Juan Dela Cruz",
  },
  {
    field: "email",
    key: "email",
    label: "Email",
    type: "email",
    autoComplete: "email",
    placeholder: "juan@email.com",
  },
  {
    field: "phone",
    key: "phone",
    label: "Mobile number",
    type: "tel",
    autoComplete: "tel",
    placeholder: "0917 000 0000",
  },
] as const

type Props =
  | {
      register: UseFormRegister<FormValues>
      errors: FieldErrors<FormValues>
      onFillSample?: () => void
    }
  | {
      person: Person
      update: (person: Person) => void
      attendeeErrors?: Partial<Record<keyof Person, string>>
    }

export function RegistrationContact(props: Props) {
  const controls = fields.map(({ field, key, label, ...input }) => (
    <FormField
      key={field}
      label={label}
      error={
        "errors" in props
          ? props.errors[field]?.message
          : props.attendeeErrors?.[key]
      }
    >
      {(control) => (
        <Input
          {...control}
          {...input}
          className="h-12 text-base"
          {...("register" in props
            ? props.register(field)
            : {
                value: props.person[key],
                onChange: (event) =>
                  props.update({ ...props.person, [key]: event.target.value }),
              })}
        />
      )}
    </FormField>
  ))
  return (
    <>
      {"onFillSample" in props && props.onFillSample && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={props.onFillSample}
        >
          Fill sample client details
        </Button>
      )}
      {controls}
    </>
  )
}
