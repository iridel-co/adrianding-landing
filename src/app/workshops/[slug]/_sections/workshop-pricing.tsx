"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import type { PublicSession } from "@/lib/public-content"
import { cn } from "@/lib/utils"

const tiers = [
  { label: "Individual", discount: 0 },
  { label: "5–9 people", discount: 5 },
  { label: "10+ people", discount: 10 },
]

const amounts = new Intl.NumberFormat("en-PH", { maximumFractionDigits: 2 })

function Price({ centavos }: { centavos: number }) {
  return (
    <>
      <span className="mr-[.05em] [font-family:system-ui,sans-serif] font-normal">
        ₱
      </span>
      {amounts.format(centavos / 100)}
    </>
  )
}

export function WorkshopPricing({
  regular,
  earlyBird,
}: {
  regular: number
  earlyBird: NonNullable<PublicSession["earlyBird"]>
}) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    const update = () => setNow(Date.now())
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const cutoff = Date.parse(earlyBird.endsAt)
  const start = Date.parse(earlyBird.startsAt)
  const active = now !== null && now >= start && now < cutoff
  const ended = now !== null && now >= cutoff
  const minutes = Math.max(0, Math.ceil((cutoff - (now ?? cutoff)) / 60000))
  const countdown = `Ends in ${Math.floor(minutes / 1440)}d ${Math.floor((minutes % 1440) / 60)}h ${minutes % 60}m`
  const prices = [
    {
      label: ended ? "Early Bird · Ended" : "Early Bird",
      price: earlyBird.centavos,
      active,
      unavailable: now !== null && !active,
      note: active ? countdown : ended ? "Offer ended" : "Upcoming offer",
    },
    {
      label: "Regular fee",
      price: regular,
      active: !active,
      unavailable: false,
      note: "per person",
    },
  ]
  const amountClass = "col-start-1 row-start-1 whitespace-nowrap tabular-nums"

  return (
    <section aria-label="Workshop investment" className="mt-8 space-y-4">
      <h2 className="font-serif text-2xl">Workshop investment</h2>
      <Card className="grid grid-cols-2 gap-0 overflow-hidden rounded-md p-0 shadow-none">
        {prices.map((rate) => (
          <div
            key={rate.price}
            className={cn(
              "p-3 text-center sm:p-4",
              rate.active ? "bg-brand text-brand-foreground" : "bg-muted/40"
            )}
          >
            <p className="text-xs font-semibold uppercase">{rate.label}</p>
            <p
              className={cn(
                "mt-1 text-xl font-bold tabular-nums sm:text-3xl",
                rate.unavailable && "line-through"
              )}
            >
              <Price centavos={rate.price} />
            </p>
            <p className="mt-1 text-xs">{rate.note}</p>
          </div>
        ))}
      </Card>
      <Card className="rounded-md p-3 shadow-none sm:p-4">
        <table className="w-full text-sm">
          <caption className="pb-3 text-left font-semibold">
            Compare rates per person
          </caption>
          <thead>
            <tr className="border-t">
              <th scope="col" className="py-2 text-left font-medium">
                Booking size
              </th>
              {prices.map((rate, index) => (
                <th
                  key={rate.price}
                  scope="col"
                  className={cn(
                    "font-medium",
                    rate.active && "text-brand font-bold"
                  )}
                >
                  {index === 0 ? "Early Bird" : "Regular"}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tiers.map(({ label, discount }) => (
              <tr key={label} className="border-t">
                <th scope="row" className="py-2 text-left font-medium">
                  {label}
                  {discount > 0 && (
                    <span className="bg-brand/10 text-brand ml-1 inline-block rounded-full px-1.5 text-xs whitespace-nowrap">
                      {discount}% off
                    </span>
                  )}
                </th>
                {prices.map((rate) => (
                  <td
                    key={rate.price}
                    className={cn(
                      "text-center",
                      rate.active && "text-brand font-bold"
                    )}
                  >
                    <span className="inline-grid text-left">
                      {tiers.map((tier) => (
                        <span
                          key={tier.discount}
                          aria-hidden={tier.discount !== discount || undefined}
                          className={cn(
                            amountClass,
                            tier.discount !== discount && "invisible",
                            rate.unavailable && "line-through"
                          )}
                        >
                          <Price
                            centavos={Math.round(
                              (rate.price * (100 - tier.discount)) / 100
                            )}
                          />
                        </span>
                      ))}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </section>
  )
}
