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
import { cn } from "@/lib/utils"
import type { Person } from "./group-booking-people"

export function RegistrationAttendees({ people }: { people: Person[] }) {
  const scrollable = people.length > 5
  const columns = scrollable
    ? "grid grid-cols-[7%_minmax(0,40%)_minmax(0,30%)_minmax(0,23%)] sm:grid-cols-[7%_minmax(0,31%)_minmax(0,38%)_minmax(0,24%)]"
    : undefined
  return (
    <Table
      role="table"
      className={cn("table-fixed", scrollable && "block")}
      containerClassName="border-border/60 bg-muted/30 rounded-xl shadow-none"
    >
      <TableCaption className="sr-only">Attendees</TableCaption>
      <TableHeader
        role="rowgroup"
        className={
          scrollable
            ? "bg-muted block overflow-y-hidden [scrollbar-gutter:stable] [scrollbar-width:thin]"
            : undefined
        }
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
            className={cn(
              "px-1.5 text-xs sm:px-3 sm:text-sm",
              !scrollable && "w-[40%] sm:w-[31%]"
            )}
          >
            Name
          </TableHead>
          <TableHead
            role="columnheader"
            scope="col"
            className={cn(
              "px-1.5 text-xs sm:px-3 sm:text-sm",
              !scrollable && "w-[31%] sm:w-[40%]"
            )}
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
        aria-label={scrollable ? "Attendee list" : undefined}
        tabIndex={scrollable ? 0 : undefined}
        className={
          scrollable
            ? "block max-h-48 overflow-x-hidden overflow-y-auto overscroll-y-contain [scrollbar-color:var(--muted-foreground)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
            : undefined
        }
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
      </TableBody>
    </Table>
  )
}
