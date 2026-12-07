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
