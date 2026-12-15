import { UserRound, UsersRound } from "lucide-react"
import { SelectionTile } from "@/app/_components/selection-tile"
import { useId } from "react"

export function BookingType({
  group,
  onChange,
}: {
  group: boolean
  onChange: (group: boolean) => void
}) {
  const name = useId()
  const noteId = name + "-point-person"
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">Booking type</legend>
      <div className="grid gap-2.5 sm:grid-cols-2">
        <SelectionTile
          title="Individual booking"
          icon={UserRound}
          type="radio"
          name={name}
          checked={!group}
          onChange={() => onChange(false)}
        />
        <SelectionTile
          title="Group booking"
          icon={UsersRound}
          type="radio"
          name={name}
          checked={group}
          describedBy={group ? noteId : undefined}
          onChange={() => onChange(true)}
        />
      </div>
      {group && (
        <p id={noteId} className="text-muted-foreground pt-1.5 text-xs">
          <strong className="text-brand font-semibold">
            Registering as point person.
          </strong>{" "}
          You’ll handle group payment and receive booking confirmations.
        </p>
      )}
    </fieldset>
  )
}
