import { Input } from "@/components/ui/input"
import { FormField as Field } from "@/app/_components/form-field"
import type { FieldErrors, UseFormRegister } from "react-hook-form"
import type { FormValues } from "./registration-model"

export function RegistrationContact({
  register,
  errors,
}: {
  register: UseFormRegister<FormValues>
  errors: FieldErrors<FormValues>
}) {
  return (
    <>
      {" "}
      <Field label="Full name" error={errors.fullName?.message}>
        {(control) => (
          <Input
            {...control}
            className="h-12 text-base"
            autoComplete="name"
            placeholder="Juan Dela Cruz"
            {...register("fullName")}
          />
        )}
      </Field>
      <Field label="Email" error={errors.email?.message}>
        {(control) => (
          <Input
            {...control}
            type="email"
            className="h-12 text-base"
            autoComplete="email"
            placeholder="juan@email.com"
            {...register("email")}
          />
        )}
      </Field>
      <Field label="Mobile number" error={errors.phone?.message}>
        {(control) => (
          <Input
            {...control}
            type="tel"
            className="h-12 text-base"
            autoComplete="tel"
            placeholder="0917 000 0000"
            {...register("phone")}
          />
        )}
      </Field>
    </>
  )
}
