import { expect, test } from "@playwright/test"
import { fillRegistration } from "./helpers/form-data"

test("Corporate programme arrows work on touch rails and in normal motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/corporate-training")
  const next = page.getByRole("button", {
    name: "Next programmes",
    exact: true,
  })
  const previous = page.getByRole("button", {
    name: "Previous programmes",
    exact: true,
  })
  await next.scrollIntoViewIfNeeded()
  await expect(previous).toBeDisabled()
  await next.click()
  await expect(previous).toBeEnabled()
  await previous.click()
  await expect(previous).toBeDisabled()
})

test("focused CMS workshop resets edge tracking after desktop-to-mobile resize", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/workshops")
  const card = page
    .getByRole("link", { name: /Exceptional Salesmanship/ })
    .first()
  await card.scrollIntoViewIfNeeded()
  await card.focus()
  await page.setViewportSize({ width: 360, height: 800 })
  const next = page.getByRole("button", {
    name: "Scroll to more workshops",
    exact: true,
  })
  const previous = page.getByRole("button", {
    name: "Scroll to previous workshops",
    exact: true,
  })
  await next.scrollIntoViewIfNeeded()
  await next.click()
  await expect(previous).toBeEnabled()
  await previous.click()
  await expect(previous).toBeDisabled()
  await next.click()
  await page.getByRole("button", { name: /^Sales/ }).click()
  await expect(previous).toBeDisabled()
  await expect(page.getByText("Showing 1 of 2 workshops")).toBeVisible()
})
test("Workshop form labels, errors and overlapping Continue activations", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto("/workshops/exceptional-salesmanship")
  await page.getByRole("button", { name: "Register now", exact: true }).click()
  const form = page
    .getByRole("dialog", { name: "Reserve your seat" })
    .locator("form")
  await expect(
    form.getByRole("heading", { name: /Step 1 of 3/ })
  ).not.toBeFocused()
  await expect(
    form.getByRole("button", { name: "Fill sample client details" })
  ).toHaveCount(0)
  const name = form.getByLabel("Full name", { exact: true })
  await name.press("Enter")
  await expect(name).toBeFocused()
  await expect(name).toHaveAttribute("aria-invalid", "true")
  await expect(name).toHaveAccessibleDescription("Please enter your full name.")
  await form.getByText("Full name", { exact: true }).click()
  await expect(name).toBeFocused()
  await fillRegistration(form)
  await form
    .locator('input[name="email"]')
    .fill(`${"a".repeat(70)}@example.com`)
  await expect(name).toHaveAttribute("aria-invalid", "false")
  await name.press("Enter")
  await expect(form.getByRole("heading", { name: /Step 2 of 3/ })).toBeVisible()
  await form.getByRole("button", { name: "Back", exact: true }).click()
  const forward = form.getByRole("button", { name: "Continue", exact: true })
  await forward.evaluate((button: HTMLButtonElement) => {
    button.click()
    button.click()
  })
  await expect(form.getByRole("heading", { name: /Step 2 of 3/ })).toBeVisible()
  await form.getByRole("button", { name: "Back", exact: true }).click()
  await expect(name).toHaveValue("Juan Dela Cruz")
  await forward.dblclick({ delay: 0 })
  await expect(form.getByRole("heading", { name: /Step 2 of 3/ })).toBeVisible()
  await expect(
    form.getByLabel("Salary range (required)", { exact: true })
  ).toHaveText("₱50,000 – ₱80,000")
  const range = form.getByRole("combobox", { name: "Salary range (required)" })
  await range.focus()
  await range.press("Enter")
  await expect(page.getByRole("listbox")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(range).toBeFocused()
  await expect(form).toBeVisible()
  await forward.click()
  await expect(form.getByRole("heading", { name: /Step 3 of 3/ })).toBeFocused()
  const dialog = page.getByRole("dialog", { name: "Reserve your seat" })
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true
  )
  await form.getByRole("button", { name: "Back", exact: true }).click()
  await expect(form.locator('input[name="occupation"]')).toHaveValue(
    "Insurance advisor"
  )
})

test("long workshop card titles fit with tags and details @layout", async ({
  page,
  isMobile,
}) => {
  const title = "bobCat_testWorkshop_007"
  for (const width of isMobile ? [360] : [360, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await page.goto(width === 360 ? "/workshops" : "/")
    const card = page
      .locator('a[href="/workshops/exceptional-salesmanship"]')
      .filter({ has: page.locator("h3") })
      .first()
    await card.scrollIntoViewIfNeeded()
    await page.evaluate(() => document.fonts.ready.then(() => undefined))

    const checkLayout = async (expectWrap: boolean) => {
      await expect
        .poll(() =>
          card.evaluate((link, expectWrap) => {
            const heading = link.querySelector("h3")!
            const tags = link.querySelector('ul[aria-label="Focus areas"]')!
            const date = heading.previousElementSibling!
            const details = heading.nextElementSibling!
            const bounds = link.getBoundingClientRect()
            const range = document.createRange()
            range.selectNodeContents(heading)
            const lines = Array.from(range.getClientRects())
            const content = [
              ...lines,
              ...Array.from(tags.children, (tag) =>
                tag.getBoundingClientRect()
              ),
              date.getBoundingClientRect(),
              details.getBoundingClientRect(),
            ]
            return (
              (!expectWrap ||
                new Set(lines.map((line) => line.top)).size > 1) &&
              content.every(
                (rect) =>
                  rect.width > 0 &&
                  rect.height > 0 &&
                  rect.left >= bounds.left - 1 &&
                  rect.right <= bounds.right + 1 &&
                  rect.top >= bounds.top - 1 &&
                  rect.bottom <= bounds.bottom + 1
              ) &&
              tags.getBoundingClientRect().bottom <=
                date.getBoundingClientRect().top &&
              details.getBoundingClientRect().height >= details.scrollHeight - 1
            )
          }, expectWrap)
        )
        .toBe(true)
    }

    if (width === 1440) {
      const details = card.locator("h3 + div")
      await expect(details).toHaveCSS("opacity", "0")
      await card.hover()
      await expect(details).toHaveCSS("opacity", "1")
    }
    await expect(card.getByText("CMS workshop summary.")).toBeVisible()
    await expect(card.getByText("Register", { exact: true })).toBeVisible()
    await checkLayout(false)
    await card.evaluate((link, title) => {
      link.querySelector("h3")!.textContent = title
      const tags = link.querySelector('ul[aria-label="Focus areas"]')!
      const template = tags.firstElementChild!
      tags.replaceChildren(
        ...["Communication", "Leadership", "Sales", "Customer Experience"].map(
          (label) => {
            const tag = template.cloneNode(true) as HTMLElement
            tag.lastChild!.textContent = label
            return tag
          }
        )
      )
    }, title)
    await checkLayout(width === 360)
  }
})

test("workshop investment changes emphasis when early bird ends", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.clock.install({ time: new Date("2026-12-15T23:59:55+08:00") })
  await page.goto("/workshops/early-bird-example")
  const investment = page.getByRole("region", { name: "Workshop investment" })
  await expect(investment.getByText(/^Ends in /)).toBeVisible()
  const smallGroup = investment.getByRole("row", { name: /5–9 people/ })
  await expect(smallGroup.getByRole("cell", { name: "₱5,225" })).toHaveClass(
    /text-brand/
  )
  await page.clock.fastForward(6000)
  await expect(investment.getByText("Offer ended")).toBeVisible()
  await expect(smallGroup.getByRole("cell", { name: "₱6,175" })).toHaveClass(
    /text-brand/
  )
  expect(await investment.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(
    320
  )
})

test("embedded group booking reviews the updated total after expiry @layout", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.clock.setFixedTime(new Date("2026-12-08T12:00:00+08:00"))
  await page.goto("/workshops/early-bird-example?bookingPreview=group")
  await page
    .locator("#workshop-registration-card")
    .getByRole("button", { name: "Reserve your seat" })
    .click()
  await expect(
    page.getByRole("radio", { name: "Individual booking" })
  ).toBeChecked()
  await page.getByText("Group booking", { exact: true }).click()
  await expect(page.getByRole("radio", { name: "Group booking" })).toBeChecked()
  await page.getByLabel("Full name").fill("Alex Reyes")
  await page.getByLabel("Email", { exact: true }).fill("alex@example.test")
  await page.getByLabel("Mobile number").fill("09171234567")
  await page.getByRole("button", { name: "Continue", exact: true }).click()
  await page.getByRole("button", { name: "Load sample group of five" }).click()
  await expect(
    page.getByRole("link", { name: "0920 900 7709" }).first()
  ).toBeVisible()
  const editor = page.getByRole("table", { name: "Edit attendees" })
  await expect(editor.getByRole("row").nth(1)).toContainText("Alex Reyes")
  const attendee = editor
    .getByRole("row")
    .nth(2)
    .getByLabel("Full name", { exact: true })
  await expect(attendee).toHaveValue("Mika Cruz")
  await attendee.fill("Mika Reyes")
  for (const width of [390, 900]) {
    await page.setViewportSize({ width, height: 844 })
    await expect(editor).toBeVisible()
    expect(
      await editor.evaluate(
        (table) =>
          table.parentElement!.scrollWidth <= table.parentElement!.clientWidth
      )
    ).toBe(true)
  }
  const add = page.getByRole("button", { name: "Add another person" })
  await expect(
    page.getByText("Your group saves 5%. Add 4 more people for 10% off.")
  ).toHaveCount(0)
  await add.click()
  await expect(
    page.getByText("Your group saves 5%. Add 4 more people for 10% off.")
  ).toBeVisible()
  await add.click()
  await expect(
    page.getByText("Your group saves 5%. Add 3 more people for 10% off.")
  ).toBeVisible()
  await page
    .getByRole("button", { name: "Continue", exact: true })
    .press("Enter")
  await expect(
    editor.getByText("Enter the attendee’s full name.").first()
  ).toBeVisible()
  await expect(
    editor.getByLabel("Full name", { exact: true }).nth(4)
  ).toBeFocused()
  await editor.getByRole("button", { name: "Remove attendee 7" }).click()
  await editor.getByRole("button", { name: "Remove attendee 6" }).click()
  await expect(
    page.getByText("Your group saves 5%. Add 4 more people for 10% off.")
  ).toHaveCount(0)
  await page.getByRole("button", { name: "Continue", exact: true }).click()
  await expect(page.getByText(/Booking total/)).toHaveCount(0)
  const attendees = page.getByRole("table", { name: "Attendees" })
  await expect(
    attendees.getByRole("row", { name: /Alex Reyes/ })
  ).toContainText("Point person")
  await expect(
    attendees.getByRole("row", { name: /Mika Reyes/ })
  ).toContainText("attendee2@example.test")
  await expect(
    attendees.getByRole("row", { name: /Mika Reyes/ })
  ).toContainText("09171234561")
  const dialog = page.getByRole("dialog", { name: "Reserve your seat" })
  await expect(
    dialog.getByText("Workshop", { exact: true }).filter({ visible: true })
  ).toBeVisible()
  await expect(
    dialog.getByText("Schedule", { exact: true }).filter({ visible: true })
  ).toBeVisible()
  await expect(
    dialog.getByText("Venue", { exact: true }).filter({ visible: true })
  ).toBeVisible()
  await dialog.getByRole("button", { name: "Continue", exact: true }).click()
  await expect(
    dialog.getByRole("heading", { name: /Step 4 of 4/ })
  ).toBeVisible()
  await expect(dialog.getByText("Booking total", { exact: true })).toBeVisible()
  await expect(
    dialog.getByText("₱5,500 × 5 people", { exact: true })
  ).toBeVisible()
  await expect(dialog.getByText("5% off", { exact: true })).toBeVisible()
  await expect(dialog.locator("s").filter({ hasText: "₱27,500" })).toBeVisible()
  await expect(dialog.getByText("₱26,125", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Simulate Early Bird ending" }).click()
  await expect(
    page.getByRole("dialog", { name: "Early Bird has ended" })
  ).toContainText("₱30,875")
  await page.getByRole("button", { name: "Review updated total" }).click()
  await page.getByRole("button", { name: "Finish", exact: true }).click()
  await expect(
    page.getByText(/Sample booking confirmed for 5 people/)
  ).toBeVisible()
})

test("group starts with individual contact details and then keeps its own draft", async ({
  page,
}) => {
  await page.goto("/workshops/early-bird-example?bookingPreview=group")
  await page
    .locator("#workshop-registration-card")
    .getByRole("button", { name: "Reserve your seat" })
    .click()
  const dialog = page.getByRole("dialog", { name: "Reserve your seat" })
  const name = dialog.getByLabel("Full name", { exact: true })
  const email = dialog.getByLabel("Email", { exact: true })
  const phone = dialog.getByLabel("Mobile number", { exact: true })
  await name.fill("Solo registrant")
  await email.fill("solo@example.test")
  await phone.fill("09171234567")
  await dialog.getByText("Group booking", { exact: true }).click()
  await expect(name).toHaveValue("Solo registrant")
  await expect(email).toHaveValue("solo@example.test")
  await expect(phone).toHaveValue("09171234567")
  await name.fill("Group contact")
  await email.fill("group@example.test")
  await dialog.getByText("Individual booking", { exact: true }).click()
  await expect(name).toHaveValue("Solo registrant")
  await dialog.getByText("Group booking", { exact: true }).click()
  await expect(name).toHaveValue("Group contact")
  await expect(email).toHaveValue("group@example.test")
  await dialog.getByText("Individual booking", { exact: true }).click()
})

test("regular workshops use their own fee and seat limit in the group preview", async ({
  page,
}) => {
  await page.goto("/workshops/exceptional-salesmanship?bookingPreview=group")
  await page
    .locator("#workshop-registration-card")
    .getByRole("button", { name: "Reserve your seat" })
    .click()
  const dialog = page.getByRole("dialog", { name: "Reserve your seat" })
  await dialog.getByText("Group booking", { exact: true }).click()
  await dialog.getByLabel("Full name", { exact: true }).fill("Alex Reyes")
  await dialog.getByLabel("Email", { exact: true }).fill("alex@example.test")
  await dialog.getByLabel("Mobile number", { exact: true }).fill("09171234567")
  const next = async () =>
    dialog.getByRole("button", { name: "Continue", exact: true }).press("Enter")
  await next()
  await expect(
    dialog.getByRole("button", { name: "Load sample group of 10" })
  ).toBeDisabled()
  await dialog
    .getByRole("button", { name: "Load sample group of five" })
    .click()
  await dialog.getByRole("button", { name: "Add another person" }).click()
  await expect(
    dialog.getByText("Your group saves 5%. Add 4 more people for 10% off.")
  ).toHaveCount(0)
  await dialog.getByRole("button", { name: "Remove attendee 6" }).click()
  await next()
  await next()
  await expect(dialog.getByText("Regular rate", { exact: true })).toBeVisible()
  await expect(
    dialog.getByText("₱6,500 × 5 people", { exact: true })
  ).toBeVisible()
  await expect(dialog.getByText("₱30,875", { exact: true })).toBeVisible()
  await expect(
    dialog.getByRole("button", { name: "Simulate Early Bird ending" })
  ).toHaveCount(0)
})
