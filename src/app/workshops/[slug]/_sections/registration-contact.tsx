import { Button } from "@/components/ui/button"
import { TableCell } from "@/components/ui/table"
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
  const controls = fields.map(({ field, key, label, ...input }) => {
    const attendee = "person" in props
    const control = (
      <FormField
        key={field}
        label={label}
        labelClassName={attendee ? "sm:sr-only" : undefined}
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
            className={
              attendee
                ? "border-input/70 h-10 min-w-0 text-base shadow-none"
                : "h-12 text-base"
            }
            {...("register" in props
              ? props.register(field)
              : {
                  value: props.person[key],
                  onChange: (event) =>
                    props.update({
                      ...props.person,
                      [key]: event.target.value,
                    }),
                })}
          />
        )}
      </FormField>
    )
    return attendee ? (
      <TableCell
        key={field}
        role="cell"
        className="block px-2 py-1 align-top sm:table-cell sm:py-2"
      >
        {control}
      </TableCell>
    ) : (
      control
    )
  })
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
