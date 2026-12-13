import type { CompanyGroup, CompanyLogo } from "./companies"
import { getPublicClients } from "./public-api"

export async function getCompanyRoster(): Promise<CompanyGroup[]> {
  const clients = await getPublicClients().catch(() => [])
  const groups = new Map<string, CompanyLogo[]>()
  for (const client of clients) {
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
