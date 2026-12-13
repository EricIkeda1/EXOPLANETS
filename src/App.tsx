import { useEffect, useMemo, useState } from 'react'
import {
  Atom, Bookmark, ChevronDown, CircleHelp, Compass, Database, Globe2,
  LayoutDashboard, Menu, Orbit, Search, SlidersHorizontal, Sparkles,
  Telescope, X, RefreshCw, ExternalLink, Star, Activity, CalendarDays,
  ChevronRight, LoaderCircle
} from 'lucide-react'
import { fetchPlanets, formatValue, type Planet } from './data'

type Section = 'Overview' | 'Planet explorer' | 'Star systems' | 'Comparisons' | 'Research library'

const navigation: { label: Section; icon: typeof LayoutDashboard }[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Planet explorer', icon: Orbit },
  { label: 'Star systems', icon: Globe2 },
  { label: 'Comparisons', icon: Activity },
  { label: 'Research library', icon: Bookmark },
]

const fallbackPlanets: Planet[] = [
  { pl_name: 'TOI-700 d', hostname: 'TOI-700', discoverymethod: 'Transit', disc_year: 2020, pl_rade: 1.14, pl_bmasse: 1.72, pl_orbper: 37.42, pl_eqt: 269, sy_dist: 31.1 },
  { pl_name: 'TRAPPIST-1 e', hostname: 'TRAPPIST-1', discoverymethod: 'Transit', disc_year: 2017, pl_rade: 0.92, pl_bmasse: 0.69, pl_orbper: 6.1, pl_eqt: 251, sy_dist: 12.4 },
  { pl_name: 'Proxima Cen b', hostname: 'Proxima Cen', discoverymethod: 'Radial Velocity', disc_year: 2016, pl_rade: null, pl_bmasse: 1.07, pl_orbper: 11.19, pl_eqt: null, sy_dist: 1.3 },
  { pl_name: 'Kepler-186 f', hostname: 'Kepler-186', discoverymethod: 'Transit', disc_year: 2014, pl_rade: 1.17, pl_bmasse: null, pl_orbper: 129.94, pl_eqt: 188, sy_dist: 177.6 },
  { pl_name: '51 Pegasi b', hostname: '51 Peg', discoverymethod: 'Radial Velocity', disc_year: 1995, pl_rade: null, pl_bmasse: 150.0, pl_orbper: 4.23, pl_eqt: 1250, sy_dist: 15.6 },
]

function App() {
  const [planets, setPlanets] = useState<Planet[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [active, setActive] = useState<Section>('Overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState('All methods')
  const [selectedPlanet, setSelectedPlanet] = useState<Planet | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchPlanets()
      setPlanets(data)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar os dados.')
      setPlanets(fallbackPlanets)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  const methods = useMemo(() => ['All methods', ...Array.from(new Set(planets.map(p => p.discoverymethod).filter((v): v is string => Boolean(v)))).sort()], [planets])
  const filtered = useMemo(() => planets.filter(p => {
    const matchesSearch = `${p.pl_name} ${p.hostname}`.toLowerCase().includes(search.toLowerCase())
    const matchesMethod = selectedMethod === 'All methods' || p.discoverymethod === selectedMethod
    return matchesSearch && matchesMethod
  }), [planets, search, selectedMethod])
  const recent = [...planets].sort((a, b) => (b.disc_year ?? 0) - (a.disc_year ?? 0)).slice(0, 5)
  const uniqueSystems = new Set(planets.map(p => p.hostname)).size
  const transitCount = planets.filter(p => p.discoverymethod === 'Transit').length
  const discoveryYears = planets.filter(p => p.disc_year).map(p => p.disc_year as number)
  const firstYear = discoveryYears.length ? Math.min(...discoveryYears) : 1992
  const latestYear = discoveryYears.length ? Math.max(...discoveryYears) : new Date().getFullYear()

  const selectSection = (label: Section) => {
    setActive(label)
    setMobileOpen(false)
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Orbit size={21} strokeWidth={1.7} /></div>
          <div><strong>EXOPLANETS</strong><span>SCIENCE EXPLORER</span></div>
          <button className="icon-button close-mobile" onClick={() => setMobileOpen(false)} aria-label="Fechar menu"><X size={19} /></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav">
          {navigation.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${active === label ? 'active' : ''}`} onClick={() => selectSection(label)}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="source-card">
            <div className="source-icon"><Database size={16} /></div>
            <div><strong>NASA Archive</strong><span>Scientific data source</span></div>
            <span className="status-dot" />
          </div>
          <a className="sidebar-link" href="https://exoplanetarchive.ipac.caltech.edu/" target="_blank" rel="noreferrer"><CircleHelp size={16} /> About the data</a>
          <div className="profile">
            <div className="avatar">E</div><div><strong>Explorer</strong><span>Personal workspace</span></div>
          </div>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setMobileOpen(false)} />}
      <main className="main-content">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Abrir menu"><Menu size={21} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-divider">/</span><strong>{active}</strong></div>
          <div className="topbar-actions">
            <div className="live-status"><span className="status-dot" /> LIVE CATALOG</div>
            <button className="icon-button" aria-label="Ajuda"><CircleHelp size={18} /></button>
          </div>
        </header>

        <div className="page-wrap">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><Sparkles size={13} /> THE UNIVERSE, IN DATA</div>
              <h1>{active === 'Overview' ? 'Explore beyond.' : active}</h1>
              <p className="page-subtitle">Discover worlds beyond our solar system through real astronomical data.</p>
            </div>
            <button className="refresh-button" onClick={() => void load()} disabled={loading}><RefreshCw size={15} className={loading ? 'spin' : ''} /> Refresh data</button>
          </section>

          {error && <div className="notice"><span>Showing a small demonstration dataset because the NASA archive could not be reached.</span><span>{error}</span></div>}

          <section className="hero-panel">
            <div className="hero-copy">
              <span className="hero-kicker">A NEW PERSPECTIVE</span>
              <h2>Somewhere out there,<br /><em>another world</em> awaits.</h2>
              <p>Explore distant planetary systems, compare their properties and understand how we find worlds around other stars.</p>
              <button className="hero-button" onClick={() => selectSection('Planet explorer')}>Explore the catalogue <ChevronRight size={16} /></button>
            </div>
            <div className="hero-art" aria-label="Ilustração artística de um exoplaneta">
              <div className="orbit orbit-one" /><div className="orbit orbit-two" />
              <div className="planet-glow" /><div className="planet-sphere" />
              <div className="hero-star star-a" /><div className="hero-star star-b" /><div className="hero-star star-c" />
              <div className="planet-caption"><span>01 / 04</span><strong>WORLDS BEYOND</strong></div>
            </div>
          </section>

          <section className="stats-grid">
            <StatCard label="PLANETS IN VIEW" value={loading ? '...' : planets.length.toLocaleString('en-US')} detail="Confirmed planet records" icon={<Orbit size={17} />} />
            <StatCard label="HOST STAR SYSTEMS" value={loading ? '...' : uniqueSystems.toLocaleString('en-US')} detail="Unique host stars" icon={<Star size={17} />} />
            <StatCard label="TRANSIT DISCOVERIES" value={loading ? '...' : transitCount.toLocaleString('en-US')} detail="Detected by transit method" icon={<Activity size={17} />} />
            <StatCard label="DISCOVERY RANGE" value={loading ? '...' : `${firstYear} to ${latestYear}`} detail="Years represented in this view" icon={<CalendarDays size={17} />} />
          </section>

          <section className="content-grid">
            <div className="section-panel catalogue-panel">
              <div className="section-heading">
                <div><span className="eyebrow">CURATED DATABASE</span><h3>{active === 'Overview' ? 'Recently discovered' : 'Planet catalogue'}</h3></div>
                <button className="text-button" onClick={() => selectSection('Planet explorer')}>View catalogue <ChevronRight size={15} /></button>
              </div>
              <div className="table-toolbar">
                <div className="search-box"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search planets or host stars..." /></div>
                <label className="filter-select"><SlidersHorizontal size={15} /><select value={selectedMethod} onChange={e => setSelectedMethod(e.target.value)}>{methods.map(m => <option key={m}>{m}</option>)}</select><ChevronDown size={14} /></label>
              </div>
              <div className="table-scroll">
                <table>
                  <thead><tr><th>PLANET</th><th>HOST STAR</th><th>DISCOVERY</th><th>RADIUS</th><th>ORBIT</th><th /></tr></thead>
                  <tbody>
                    {filtered.slice(0, 8).map(planet => <tr key={planet.pl_name} onClick={() => setSelectedPlanet(planet)} className="planet-row">
                      <td><div className="planet-name"><span className="mini-planet" /> <strong>{planet.pl_name}</strong></div></td>
                      <td>{planet.hostname}</td><td>{planet.disc_year ?? 'Not reported'}</td>
                      <td>{planet.pl_rade == null ? 'Not reported' : `${formatValue(planet.pl_rade)} R⊕`}</td>
                      <td>{planet.pl_orbper == null ? 'Not reported' : `${formatValue(planet.pl_orbper)} d`}</td>
                      <td><ChevronRight size={15} className="row-chevron" /></td>
                    </tr>)}
                    {!loading && filtered.length === 0 && <tr><td colSpan={6} className="empty-state">No planets match your search.</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="table-footer"><span>Showing {Math.min(filtered.length, 8)} of {filtered.length} records</span><span>Source: NASA Exoplanet Archive</span></div>
            </div>

            <div className="right-column">
              <div className="section-panel method-panel">
                <div className="section-heading"><div><span className="eyebrow">HOW WE FIND THEM</span><h3>Detection methods</h3></div><Atom size={18} className="muted-icon" /></div>
                <div className="method-list">
                  <MethodBar label="Transit" count={transitCount} total={planets.length} color="blue" />
                  <MethodBar label="Radial velocity" count={planets.filter(p => p.discoverymethod === 'Radial Velocity').length} total={planets.length} color="lavender" />
                  <MethodBar label="Other methods" count={planets.filter(p => p.discoverymethod && !['Transit', 'Radial Velocity'].includes(p.discoverymethod)).length} total={planets.length} color="muted" />
                </div>
                <p className="panel-footnote">Distribution within the currently loaded catalogue.</p>
              </div>
              <div className="section-panel source-panel">
                <div className="source-top"><div className="source-icon large"><Telescope size={18} /></div><span className="verified-label">PRIMARY SOURCE</span></div>
                <h3>NASA Exoplanet Archive</h3>
                <p>A continuously updated scientific archive of confirmed planets and their host stars.</p>
                <a href="https://exoplanetarchive.ipac.caltech.edu/" target="_blank" rel="noreferrer" className="source-action">Explore official archive <ExternalLink size={14} /></a>
              </div>
            </div>
          </section>

          <footer className="page-footer"><span>EXOPLANETS is an independent educational project.</span><span>{lastUpdated ? `Data refreshed at ${lastUpdated.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : 'Connecting to NASA archive'}</span></footer>
        </div>
      </main>

      {selectedPlanet && <div className="modal-backdrop" onClick={() => setSelectedPlanet(null)}><section className="planet-modal" onClick={e => e.stopPropagation()}>
        <button className="icon-button modal-close" onClick={() => setSelectedPlanet(null)} aria-label="Close"><X size={19} /></button>
        <span className="eyebrow">EXOPLANET PROFILE</span><div className="modal-planet-art"><div className="modal-planet" /></div>
        <h2>{selectedPlanet.pl_name}</h2><p className="modal-host">Orbiting {selectedPlanet.hostname}</p>
        <div className="modal-stats">
          <Detail label="Radius" value={selectedPlanet.pl_rade == null ? 'Not reported' : `${formatValue(selectedPlanet.pl_rade)} Earth radii`} />
          <Detail label="Mass" value={selectedPlanet.pl_bmasse == null ? 'Not reported' : `${formatValue(selectedPlanet.pl_bmasse)} Earth masses`} />
          <Detail label="Orbital period" value={selectedPlanet.pl_orbper == null ? 'Not reported' : `${formatValue(selectedPlanet.pl_orbper)} days`} />
          <Detail label="Equilibrium temperature" value={selectedPlanet.pl_eqt == null ? 'Not reported' : `${formatValue(selectedPlanet.pl_eqt, 0)} K`} />
          <Detail label="Discovery year" value={String(selectedPlanet.disc_year ?? 'Not reported')} />
          <Detail label="Method" value={selectedPlanet.discoverymethod ?? 'Not reported'} />
        </div>
        <p className="modal-note">Values are reported by the NASA Exoplanet Archive. Missing measurements are shown as not reported.</p>
      </section></div>}
    </div>
  )
}

function StatCard({ label, value, detail, icon }: { label: string; value: string; detail: string; icon: React.ReactNode }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><strong className="stat-value">{value}</strong><span className="stat-detail">{detail}</span></div>
}
function MethodBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const percent = total ? (count / total) * 100 : 0
  return <div className="method-row"><div className="method-label"><span>{label}</span><strong>{count.toLocaleString('en-US')}</strong></div><div className="progress-track"><div className={`progress-fill ${color}`} style={{ width: `${percent}%` }} /></div></div>
}
function Detail({ label, value }: { label: string; value: string }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>
}

export default App
