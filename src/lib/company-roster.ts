import type { CompanyGroup, CompanyLogo } from "./companies"
import { getPublicClients } from "./public-api"

// Portal currently publishes these test records. Remove this guard after
// they are unpublished at the source.
const portalTestClients = new Set([
  "9fd74d70-d6ee-4d51-9cce-89fa009f10cd",
  "67df61a1-8dde-40df-91ad-8253a94126c8",
])

export async function getCompanyRoster(): Promise<CompanyGroup[]> {
  const clients = await getPublicClients().catch(() => [])
  const groups = new Map<string, CompanyLogo[]>()
  for (const client of clients) {
    if (portalTestClients.has(client.id)) continue
    const category = client.industry?.name || "Other"
    const logos = groups.get(category) ?? []
    const name = client.name.trim()
    const { width, height } = client.logo ?? {}
    const logo: CompanyLogo = {
      name,
      src: client.logo?.url,
      shape: width && height && width < height * 1.5 ? "square" : "wide",
    }
    if (client.isFeatured) logos.unshift(logo)
    else logos.push(logo)
    groups.set(category, logos)
  }

  return Array.from(groups, ([category, logos]) => ({ category, logos }))
}
