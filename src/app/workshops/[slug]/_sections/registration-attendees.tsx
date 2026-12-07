import { Mail, Phone, UserRound } from "lucide-react"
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
    <div className="border-border/60 bg-muted/30 overflow-hidden rounded-xl border">
      <Table className="table-fixed">
        <TableCaption className="sr-only">Attendees</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead
              scope="col"
              className="px-1.5 text-xs sm:px-2 sm:text-sm"
            >
              <span className="flex flex-col items-start gap-1 min-[360px]:flex-row min-[360px]:items-center">
                <UserRound
                  aria-hidden
                  className="text-brand size-3.5 shrink-0"
                />
                Name
              </span>
            </TableHead>
            <TableHead
              scope="col"
              className="w-[40%] px-1.5 text-xs sm:px-2 sm:text-sm"
            >
              <span className="flex flex-col items-start gap-1 min-[360px]:flex-row min-[360px]:items-center">
                <Mail aria-hidden className="text-brand size-3.5 shrink-0" />
                Email
              </span>
            </TableHead>
            <TableHead
              scope="col"
              className="px-1.5 text-xs sm:px-2 sm:text-sm"
            >
              <span className="flex flex-col items-start gap-1 min-[360px]:flex-row min-[360px]:items-center">
                <Phone aria-hidden className="text-brand size-3.5 shrink-0" />
                Mobile
              </span>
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
                <span className={index === 0 ? "font-semibold" : undefined}>
                  {person.name}
                </span>
                {index === 0 && (
                  <span className="text-brand mt-1 flex flex-wrap items-center gap-x-1 text-xs font-semibold">
                    <UserRound aria-hidden className="size-3.5 shrink-0" />
                    Point person
                  </span>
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
