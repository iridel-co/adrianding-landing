import { Badge } from "@/components/ui/badge"

export function GroupBookingBadge({ count }: { count: number }) {
  return <Badge variant="secondary">Group booking · {count} people</Badge>
}
