import { UserRound } from "lucide-react"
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
    <Table
      className="table-fixed"
      containerClassName="border-border/60 bg-muted/30 rounded-xl shadow-none"
    >
      <TableCaption className="sr-only">Attendees</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col" className="px-1.5 text-xs sm:px-2 sm:text-sm">
            Name
          </TableHead>
          <TableHead
            scope="col"
            className="w-[40%] px-1.5 text-center text-xs sm:px-2 sm:text-sm"
          >
            Email
          </TableHead>
          <TableHead
            scope="col"
            className="px-1.5 text-center text-xs sm:px-2 sm:text-sm"
          >
            Mobile
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {people.map((person, index) => (
          <TableRow
            key={index}
            className={index === 0 ? "bg-brand/5" : undefined}
          >
            <TableCell className="font-medium [overflow-wrap:anywhere] whitespace-normal">
              {index === 0 ? (
                <span className="flex items-start gap-1 font-semibold">
                  <UserRound
                    aria-hidden
                    className="text-brand mt-0.5 size-3.5 shrink-0"
                  />
                  <span className="min-w-0">
                    {person.name}
                    <span className="sr-only"> (Point person)</span>
                  </span>
                </span>
              ) : (
                person.name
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
  )
}
