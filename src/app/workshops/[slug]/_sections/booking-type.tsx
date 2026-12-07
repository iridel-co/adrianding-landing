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
          onChange={() => onChange(true)}
        />
      </div>
    </fieldset>
  )
}
