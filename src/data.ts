export type Planet = {
  pl_name: string
  hostname: string
  discoverymethod: string | null
  disc_year: number | null
  pl_rade: number | null
  pl_bmasse: number | null
  pl_orbper: number | null
  pl_eqt: number | null
  sy_dist: number | null
}

const TAP_URL = 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync'

export async function fetchPlanets(): Promise<Planet[]> {
  const query = `SELECT TOP 250 pl_name, hostname, discoverymethod, disc_year, pl_rade, pl_bmasse, pl_orbper, pl_eqt, sy_dist FROM pscomppars WHERE pl_name IS NOT NULL ORDER BY disc_year DESC`
  const params = new URLSearchParams({ query, format: 'json' })
  const response = await fetch(`${TAP_URL}?${params.toString()}`)
  if (!response.ok) throw new Error('Não foi possível consultar o catálogo da NASA.')
  return response.json() as Promise<Planet[]>
}

export const formatValue = (value: number | null, digits = 2) =>
  value === null || value === undefined || !Number.isFinite(value)
    ? 'Não informado'
    : value.toLocaleString('pt-BR', { maximumFractionDigits: digits })
