"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import type { PublicSession } from "@/lib/public-content"
import { cn } from "@/lib/utils"
import { defaultGroupDiscounts } from "./workshop-prices"

const amounts = new Intl.NumberFormat("en-PH", { maximumFractionDigits: 2 })

function Price({
  centavos,
  featured = false,
}: {
  centavos: number
  featured?: boolean
}) {
  return (
    <>
      <span
        className={cn(
          "mr-[.06em] [font-family:Segoe_UI,Arial,sans-serif] font-normal",
          featured && "mr-[.045em] text-[.77em]"
        )}
      >
        ₱
      </span>
      {amounts.format(centavos / 100)}
    </>
  )
}

export function WorkshopPricing({
  regular,
  earlyBird,
  groupDiscounts = defaultGroupDiscounts,
}: {
  regular: number
  earlyBird: NonNullable<PublicSession["earlyBird"]>
  groupDiscounts?: PublicSession["groupDiscounts"]
}) {
  const tiers = [
    { label: "Individual", discount: 0 },
    ...groupDiscounts.map(({ minApplicants, maxApplicants, percent }) => ({
      label:
        maxApplicants === null
          ? `${minApplicants}+ people`
          : `${minApplicants}–${maxApplicants} people`,
      discount: percent,
    })),
  ]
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
    <section
      aria-label="Workshop investment"
      className="mt-8 space-y-4 font-sans"
    >
      <h2 className="font-serif text-[clamp(1.6rem,3vw,2rem)] leading-tight tracking-[-0.035em]">
        Workshop investment
      </h2>
      <Card className="grid grid-cols-2 gap-0 overflow-hidden rounded-[5px] border-[#dad2d2] p-0 shadow-none">
        {prices.map((rate) => (
          <div
            key={rate.price}
            className={cn(
              "px-3 py-[15px] text-center sm:px-5 sm:py-[17px]",
              rate.active ? "bg-brand text-brand-foreground" : "bg-[#faf8f6]"
            )}
          >
            <p className="text-[11px] font-semibold tracking-[0.13em] uppercase">
              {rate.label}
            </p>
            <p
              className={cn(
                "mt-1 text-[clamp(1.625rem,3vw,2.6875rem)] leading-tight font-[750] tracking-[-0.035em] tabular-nums",
                rate.unavailable && "text-muted-foreground line-through"
              )}
            >
              <Price centavos={rate.price} featured />
            </p>
            <p className={cn("mt-1 text-xs", rate.active && "font-semibold")}>
              {rate.note}
            </p>
          </div>
        ))}
      </Card>
      <Card className="rounded-[5px] border-[#dad2d2] px-2.5 pt-3 pb-2 shadow-none sm:px-5 sm:pt-[17px]">
        <table className="w-full text-[13px] leading-[1.6] sm:text-sm">
          <caption className="pb-2 text-left text-base leading-[1.5] font-[650]">
            Compare rates per person
          </caption>
          <thead>
            <tr className="text-muted-foreground border-t border-[#e8e0de] text-xs">
              <th scope="col" className="py-2 text-left font-normal">
                Booking size
              </th>
              {prices.map((rate, index) => (
                <th
                  key={rate.price}
                  scope="col"
                  className={cn(
                    "py-2 font-medium",
                    rate.active && "text-brand font-[750]"
                  )}
                >
                  {index === 0 ? "Early bird" : "Regular"}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tiers.map(({ label, discount }) => (
              <tr key={label} className="border-t border-[#e8e0de]">
                <th scope="row" className="py-2 text-left font-normal">
                  {label}
                  {discount > 0 && (
                    <span className="text-brand ml-0.5 inline-block rounded-full bg-[#f4e9e8] px-2 py-0.5 text-[10px] leading-[1.4] font-bold whitespace-nowrap max-[350px]:ml-0 max-[350px]:block max-[350px]:w-fit sm:ml-1 sm:text-[11px]">
                      {discount}% off
                    </span>
                  )}
                </th>
                {prices.map((rate) => (
                  <td
                    key={rate.price}
                    className={cn(
                      "text-center",
                      rate.active && "text-brand font-[750]"
                    )}
                  >
                    <span className="inline-grid text-left">
                      {tiers.map((tier) => (
                        <span
                          key={tier.label}
                          aria-hidden={tier.label !== label || undefined}
                          className={cn(
                            amountClass,
                            tier.label !== label && "invisible",
                            rate.unavailable &&
                              "text-muted-foreground line-through"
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
