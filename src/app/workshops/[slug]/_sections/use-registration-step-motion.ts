import type { RefObject } from "react"
import { gsap, useGSAP } from "@/app/_lib/gsap"

export function useRegistrationStepMotion(
  paneRef: RefObject<HTMLDivElement | null>,
  step: number
) {
  useGSAP(
    () => {
      const el = paneRef.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          el,
          { opacity: 0, x: 24 },
          { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" }
        )
      })
      return () => mm.revert()
    },
    { dependencies: [step], revertOnUpdate: true }
  )
}
