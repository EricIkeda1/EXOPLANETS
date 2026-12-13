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

const API_URL = '/api/exoplanets'

export async function fetchPlanets(): Promise<Planet[]> {
  const query = `SELECT TOP 250 pl_name, hostname, discoverymethod, disc_year, pl_rade, pl_bmasse, pl_orbper, pl_eqt, sy_dist FROM pscomppars WHERE pl_name IS NOT NULL ORDER BY disc_year DESC`
  const params = new URLSearchParams({ query, format: 'json' })
  const response = await fetch(`${API_URL}?${params.toString()}`)

  if (!response.ok) {
    throw new Error(`A NASA respondeu com o status ${response.status}.`)
  }

  const data: unknown = await response.json()
  if (!Array.isArray(data)) {
    throw new Error('A resposta da NASA não contém uma lista válida de planetas.')
  }

  return data as Planet[]
}

export const formatValue = (value: number | null, digits = 2) =>
  value === null || value === undefined || !Number.isFinite(value)
    ? 'Não informado'
    : value.toLocaleString('pt-BR', { maximumFractionDigits: digits })
