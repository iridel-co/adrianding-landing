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
          <TableHead scope="col" className="px-1.5 text-xs sm:px-2 sm:text-sm">
            Name
          </TableHead>
          <TableHead
            scope="col"
            className="w-[40%] px-1.5 text-xs sm:px-2 sm:text-sm"
          >
            Email
          </TableHead>
          <TableHead scope="col" className="px-1.5 text-xs sm:px-2 sm:text-sm">
            Mobile
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {people.map((person, index) => (
          <TableRow
            key={index}
            className={index === 0 ? "bg-brand/5 hover:bg-brand/5" : undefined}
          >
            <TableCell className="font-medium [overflow-wrap:anywhere] whitespace-normal">
              {index === 0 ? (
                <span className="flex items-start gap-1 font-semibold">
                  <UserRound
                    aria-hidden
                    className="text-brand mt-0.5 size-3.5 shrink-0"
                  />
                  <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span>{person.name}</span>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger
                          type="button"
                          className="bg-brand/10 text-brand focus-visible:ring-ring rounded-full px-2 py-0.5 text-left text-xs font-semibold focus-visible:ring-2 focus-visible:outline-none"
                        >
                          Point person
                        </TooltipTrigger>
                        <TooltipContent side="top" className="z-[110] max-w-56">
                          The point person receives the booking confirmation and
                          payment instructions by email.
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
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
