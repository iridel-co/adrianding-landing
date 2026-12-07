import "server-only"

export function workshopSubmissionsDisabled() {
  return (
    process.env.VERCEL_ENV !== "production" &&
    process.env.DISABLE_BOOKING_SUBMISSIONS === "true"
  )
}
