import { expect, test } from "@playwright/test"
import { chooseSelect } from "./helpers/form-data"

test.describe("no-send workshop preview", () => {
  test.skip(
    process.env.DISABLE_BOOKING_SUBMISSIONS !== "true",
    "Preview flag required"
  )

  test("catalogue lists sample workshops with active and ended offers", async ({
    page,
  }) => {
    await page.goto("/workshops")
    for (const state of ["open", "ended"]) {
      const path = "/workshops/sample-early-bird-" + state
      await expect(page.locator('a[href="' + path + '"]').first()).toBeVisible()
      await page.goto(path)
      const heading = page.getByRole("heading", {
        name: state === "open" ? "Early Birdie" : "No Birdie",
        exact: true,
      })
      await expect(heading).toBeVisible()
      if (state === "open") {
        await expect(page.getByText(/^Ends in /)).toBeVisible()
      } else {
        await expect(
          page.getByText("Early Bird · Ended", { exact: true })
        ).toBeVisible()
        await expect(
          page.locator(".line-through").filter({ hasText: "₱5,500" }).first()
        ).toBeVisible()
      }
      await page
        .locator("#workshop-registration-card")
        .getByRole("button", { name: "Reserve your seat" })
        .click()
      await expect(
        page.getByRole("radio", { name: "Group booking" })
      ).toBeAttached()
      await page.goto("/workshops")
    }
  })

  for (const group of [false, true]) {
    test(`completes a sample ${group ? "group" : "individual"} booking`, async ({
      page,
    }) => {
      const writes: string[] = []
      await page.route("**/api/registrations", async (route) => {
        if (route.request().method() === "GET") return route.continue()
        writes.push(route.request().url())
        await route.abort()
      })
      await page.goto("/workshops/exceptional-salesmanship")
      await page
        .locator("#workshop-registration-card")
        .getByRole("button", { name: "Reserve your seat" })
        .click()
      const form = page.getByRole("dialog", { name: "Reserve your seat" })
      if (group) await form.getByText("Group booking", { exact: true }).click()
      await form.locator('input[name="fullName"]').fill("Juan Dela Cruz")
      await form.locator('input[name="email"]').fill("juan@example.test")
      await form.locator('input[name="phone"]').fill("09175550148")
      const next = () =>
        form
          .getByRole("button", { name: "Continue", exact: true })
          .press("Enter")
      await next()
      if (group) {
        await form
          .getByRole("button", { name: "Load sample group of five" })
          .click()
        await next()
      } else {
        await form.locator('input[name="occupation"]').fill("Insurance advisor")
        await chooseSelect(form, "Salary range (required)", "₱50,000 – ₱80,000")
      }
      await next()
      if (!group) await form.getByRole("checkbox").check()
      await form.getByRole("button", { name: "Finish", exact: true }).click()
      await expect(
        page.getByRole("heading", { name: "Sample booking complete." })
      ).toBeVisible()
      await expect(
        page.getByText("Sample booking. No registration or email was sent.")
      ).toBeVisible()
      if (group)
        await expect(
          page.getByText("Group booking · 5 people", { exact: true })
        ).toBeVisible()
      expect(writes).toEqual([])
    })
  }
})
