import { FormField } from "@/app/_components/form-field"
import { Input } from "@/components/ui/input"

const fields = [
  { key: "name", label: "Full name", type: "text" },
  { key: "email", label: "Email", type: "email" },
  { key: "phone", label: "Mobile number", type: "tel" },
] as const
export const blank = { name: "", email: "", phone: "" }
export const examples = [
  "Alex Reyes",
  "Mika Cruz",
  "Jo Santos",
  "Kai Ramos",
  "Sam Lim",
].map((name, index) => ({
  name,
  email: `attendee${index + 1}@example.test`,
  phone: `0917123456${index}`,
}))

export type Person = typeof blank

export function PersonFields({
  person,
  update,
}: {
  person: Person
  update: (person: Person) => void
}) {
  return fields.map(({ key, label, type }) => (
    <FormField key={key} label={label}>
      {(control) => (
        <Input
          {...control}
          type={type}
          required
          value={person[key]}
          onChange={(event) => update({ ...person, [key]: event.target.value })}
        />
      )}
    </FormField>
  ))
}
