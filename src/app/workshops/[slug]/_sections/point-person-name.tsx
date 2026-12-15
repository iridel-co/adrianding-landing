import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { AttendeeName } from "./attendee-name"

export function PointPersonName({ name }: { name: string }) {
  return (
    <span className="flex min-w-0 items-baseline gap-1 sm:gap-2">
      <AttendeeName name={name} />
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
            The point person receives the booking confirmation and payment
            instructions by email.
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </span>
  )
}
