import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PointPersonName } from "./point-person-name"
import { AttendeeName } from "./attendee-name"
import type { ReactNode } from "react"
import type { Person } from "./group-booking-people"

export function RegistrationAttendees({
  people,
  footer,
}: {
  people: Person[]
  footer?: ReactNode
}) {
  const columns =
    "grid grid-cols-[2rem_minmax(0,4fr)_minmax(0,3fr)_minmax(0,3fr)] sm:grid-cols-[2rem_minmax(0,3fr)_minmax(0,4fr)_minmax(0,3fr)]"
  return (
    <Table
      role="table"
      className="flex min-h-0 flex-col"
      containerClassName="border-border/60 bg-muted/30 flex min-h-0 overflow-hidden rounded-xl shadow-none"
    >
      <TableCaption className="sr-only">Attendees</TableCaption>
      <TableHeader
        role="rowgroup"
        className="bg-muted block shrink-0 overflow-y-hidden [scrollbar-gutter:stable] [scrollbar-width:thin]"
      >
        <TableRow role="row" className={columns}>
          <TableHead
            scope="col"
            aria-label="Participant number"
            className="w-8 px-2"
          >
            #
          </TableHead>
          <TableHead
            role="columnheader"
            scope="col"
            className="px-1.5 text-xs sm:px-3 sm:text-sm"
          >
            Name
          </TableHead>
          <TableHead
            role="columnheader"
            scope="col"
            className="px-1.5 text-xs sm:px-3 sm:text-sm"
          >
            Email
          </TableHead>
          <TableHead
            role="columnheader"
            scope="col"
            className="px-1.5 text-xs sm:px-3 sm:text-sm"
          >
            Mobile
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody
        role="rowgroup"
        aria-label="Attendee rows"
        tabIndex={0}
        className="block min-h-0 overflow-x-hidden overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable] [scrollbar-width:thin]"
      >
        {people.map((person, index) => (
          <TableRow key={index} role="row" className={columns}>
            <TableCell
              role="cell"
              className="text-muted-foreground px-2 tabular-nums"
            >
              {index + 1}
            </TableCell>
            <TableCell
              role="cell"
              className="px-1.5 font-medium [overflow-wrap:anywhere] whitespace-normal sm:px-3"
            >
              {index === 0 ? (
                <PointPersonName name={person.name} />
              ) : (
                <AttendeeName name={person.name} />
              )}
            </TableCell>
            <TableCell
              role="cell"
              className="px-1.5 [overflow-wrap:anywhere] whitespace-normal sm:px-3"
            >
              {person.email}
            </TableCell>
            <TableCell
              role="cell"
              className="px-1.5 [overflow-wrap:anywhere] whitespace-normal tabular-nums sm:px-3"
            >
              {person.phone}
            </TableCell>
          </TableRow>
        ))}
        {footer && (
          <TableRow role="row" className="block">
            <TableCell role="cell" colSpan={4} className="block">
              {footer}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}
