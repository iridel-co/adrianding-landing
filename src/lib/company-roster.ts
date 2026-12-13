import {
  COMPANY_GROUPS,
  type CompanyGroup,
  type CompanyLogo,
} from "./companies"
import { getPublicClients } from "./public-api"

export async function getCompanyRoster(): Promise<CompanyGroup[]> {
  const clients = await getPublicClients().catch(() => [])
  const groups = new Map<string, CompanyLogo[]>()
  const cmsNames = new Set<string>()
  const nameKey = (name: string) => name.trim().toLowerCase()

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
    cmsNames.add(nameKey(name))
  }

  // Keep the existing roster available while the Portal catalogue is populated.
  for (const { category, logos } of COMPANY_GROUPS) {
    const local = logos.filter((logo) => !cmsNames.has(nameKey(logo.name)))
    if (local.length)
      groups.set(category, [...(groups.get(category) ?? []), ...local])
  }

  return Array.from(groups, ([category, logos]) => ({ category, logos }))
}
