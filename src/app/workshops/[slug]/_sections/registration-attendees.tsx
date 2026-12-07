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
          <TableHead
            scope="col"
            className="w-[44%] px-1.5 text-xs sm:w-[34%] sm:px-3 sm:text-sm"
          >
            Name
          </TableHead>
          <TableHead
            scope="col"
            className="w-[31%] px-1.5 text-xs sm:w-[40%] sm:px-3 sm:text-sm"
          >
            Email
          </TableHead>
          <TableHead scope="col" className="px-1.5 text-xs sm:px-3 sm:text-sm">
            Mobile
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {people.map((person, index) => (
          <TableRow key={index}>
            <TableCell className="px-1.5 font-medium [overflow-wrap:anywhere] whitespace-normal sm:px-3">
              {index === 0 ? (
                <span className="flex min-w-0 items-center gap-1 whitespace-nowrap sm:gap-2">
                  <span className="min-w-0 truncate" title={person.name}>
                    {person.name}
                  </span>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span
                          tabIndex={0}
                          className="bg-brand/10 text-brand focus-visible:ring-ring shrink-0 rounded-full px-1 py-0.5 text-[0.625rem] font-medium focus-visible:ring-2 focus-visible:outline-none sm:px-2 sm:text-xs"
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
            <TableCell className="px-1.5 [overflow-wrap:anywhere] whitespace-normal sm:px-3">
              {person.email}
            </TableCell>
            <TableCell className="px-1.5 [overflow-wrap:anywhere] whitespace-normal tabular-nums sm:px-3">
              {person.phone}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
