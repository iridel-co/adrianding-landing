"use client"

import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form"
import { FormSelect } from "@/app/_components/form-select"
import { FormField as Field } from "@/app/_components/form-field"
import { Input } from "@/components/ui/input"
import { SALARY_RANGES, type FormValues } from "./registration-model"

export function RegistrationDetails({
  register,
  formControl,
  errors,
  disabled,
  group,
}: {
  register: UseFormRegister<FormValues>
  formControl: Control<FormValues>
  errors: FieldErrors<FormValues>
  disabled: boolean
  group: boolean
}) {
  return (
    <>
      <RegistrationContactDetails register={register} errors={errors} />
      {!group && (
        <Field label="Salary range" error={errors.salaryRange?.message}>
          {(input) => (
            <Controller
              name="salaryRange"
              control={formControl}
              render={({ field }) => (
                <FormSelect
                  {...input}
                  ref={field.ref}
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  disabled={disabled}
                  aria-label="Salary range (required)"
                  placeholder="Select a range"
                  options={SALARY_RANGES.map((value) => ({
                    value,
                    label: value,
                  }))}
                />
              )}
            />
          )}
        </Field>
      )}
    </>
  )
}

export function RegistrationContactDetails({
  register,
  errors,
}: {
  register: UseFormRegister<FormValues>
  errors: FieldErrors<FormValues>
}) {
  return (
    <>
      <Field
        label="Occupation / role (optional)"
        error={errors.occupation?.message}
      >
        {(control) => (
          <Input
            {...control}
            className="h-12 text-base"
            placeholder="e.g. Insurance advisor"
            {...register("occupation")}
          />
        )}
      </Field>
      <Field label="City (optional)" error={errors.city?.message}>
        {(control) => (
          <Input
            {...control}
            className="h-12 text-base"
            autoComplete="address-level2"
            placeholder="Cebu City"
            {...register("city")}
          />
        )}
      </Field>
    </>
  )
}
