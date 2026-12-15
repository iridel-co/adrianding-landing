import { PointPersonName } from "./point-person-name"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { RegistrationContact } from "./registration-contact"
import type { Person } from "./group-booking-people"

export function RegistrationAttendeeEditor({
  contact,
  people,
  errors,
  onUpdate,
  onRemove,
}: {
  contact: Person
  people: Person[]
  errors: Partial<Record<keyof Person, string>>[]
  onUpdate: (index: number, person: Person) => void
  onRemove: (index: number) => void
}) {
  return (
    <Table
      role="table"
      className="block table-fixed sm:table"
      containerClassName="border-border/60 bg-muted/30"
    >
      <TableCaption className="sr-only">Edit attendees</TableCaption>
      <TableHeader
        role="rowgroup"
        className="sr-only sm:not-sr-only sm:table-header-group"
      >
        <TableRow role="row">
          <TableHead
            scope="col"
            aria-label="Participant number"
            className="w-8 px-2"
          >
            #
          </TableHead>
          <TableHead scope="col" className="px-2">
            Name
          </TableHead>
          <TableHead scope="col" className="w-[36%] px-2">
            Email
          </TableHead>
          <TableHead scope="col" className="w-[25%] px-2">
            Mobile
          </TableHead>
          <TableHead scope="col" className="w-12 px-2">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody role="rowgroup" className="block sm:table-row-group">
        <TableRow
          role="row"
          className="grid gap-y-1 px-2 py-3 sm:table-row sm:p-0"
        >
          <TableCell
            role="cell"
            className="text-muted-foreground px-2 tabular-nums"
          >
            1
          </TableCell>
          <TableCell
            role="cell"
            className="block px-2 py-0 font-medium [overflow-wrap:anywhere] whitespace-normal sm:table-cell sm:py-2"
          >
            <PointPersonName name={contact.name} />
          </TableCell>
          <TableCell
            role="cell"
            className="block px-2 py-0 [overflow-wrap:anywhere] whitespace-normal sm:table-cell sm:py-2"
          >
            {contact.email}
          </TableCell>
          <TableCell
            role="cell"
            className="block px-2 py-0 tabular-nums sm:table-cell sm:py-2"
          >
            {contact.phone}
          </TableCell>
          <TableCell role="cell" className="hidden sm:table-cell" />
        </TableRow>
        {people.map((person, index) => (
          <TableRow
            role="row"
            key={index}
            className="grid px-2 py-2 focus-within:ring-0 sm:table-row sm:p-0"
          >
            <TableCell
              role="cell"
              className="text-muted-foreground px-2 tabular-nums"
            >
              {index + 2}
            </TableCell>
            <RegistrationContact
              person={person}
              update={(entry) => onUpdate(index, entry)}
              attendeeErrors={errors[index]}
            />
            <TableCell
              role="cell"
              className="block px-2 py-1 text-right align-top sm:table-cell sm:py-2"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onRemove(index)}
                aria-label={`Remove attendee ${index + 2}`}
              >
                <X aria-hidden />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
