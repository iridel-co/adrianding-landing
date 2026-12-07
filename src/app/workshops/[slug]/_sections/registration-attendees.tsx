import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Person } from "./group-booking-people"

export function RegistrationAttendees({ people }: { people: Person[] }) {
  return (
    <div className="border-border overflow-hidden rounded-lg border">
      <Table className="table-fixed">
        <TableCaption className="sr-only">Attendees</TableCaption>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead scope="col">Name</TableHead>
            <TableHead scope="col" className="w-[40%]">
              Email
            </TableHead>
            <TableHead scope="col">Mobile</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {people.map((person, index) => (
            <TableRow key={index}>
              <TableCell className="font-medium [overflow-wrap:anywhere] whitespace-normal">
                {person.name}
                {index === 0 && (
                  <span className="text-brand block text-xs">Point person</span>
                )}
              </TableCell>
              <TableCell className="[overflow-wrap:anywhere] whitespace-normal">
                {person.email}
              </TableCell>
              <TableCell className="[overflow-wrap:anywhere] whitespace-normal tabular-nums">
                {person.phone}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
