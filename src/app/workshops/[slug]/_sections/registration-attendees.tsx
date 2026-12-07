import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import type { Person } from "./group-booking-people"

export function RegistrationAttendees({ people }: { people: Person[] }) {
  const scrollable = people.length > 5
  const columns = scrollable
    ? "grid grid-cols-[minmax(0,44%)_minmax(0,31%)_minmax(0,25%)] sm:grid-cols-[minmax(0,34%)_minmax(0,40%)_minmax(0,26%)]"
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
            role="columnheader"
            scope="col"
            className={cn(
              "px-1.5 text-xs sm:px-3 sm:text-sm",
              !scrollable && "w-[44%] sm:w-[34%]"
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
              className="px-1.5 font-medium [overflow-wrap:anywhere] whitespace-normal sm:px-3"
            >
              {index === 0 ? (
                <span className="flex min-w-0 items-baseline gap-1 sm:gap-2">
                  <span
                    className="min-w-0 [overflow-wrap:anywhere]"
                    title={person.name}
                  >
                    {person.name}
                  </span>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span
                          tabIndex={0}
                          className="bg-brand/10 text-brand focus-visible:ring-ring shrink-0 rounded-full px-1 py-0.5 text-[0.625rem] font-medium whitespace-nowrap focus-visible:ring-2 focus-visible:outline-none sm:px-2 sm:text-xs"
                        >
                          Point person
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="z-[110] max-w-56">
                        The point person receives the booking confirmation and
                        payment instructions by email.
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </span>
              ) : (
                person.name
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
