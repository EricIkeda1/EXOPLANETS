import { useEffect, useMemo, useState } from 'react'
import {
  Activity, Atom, Bookmark, Check, ChevronDown, ChevronRight, CircleHelp,
  Database, Download, ExternalLink, Globe2, LayoutDashboard, Menu, Orbit,
  RefreshCw, Search, SlidersHorizontal, Sparkles, Star, Telescope, Trash2, X
} from 'lucide-react'
import { fetchPlanets, formatValue, type Planet } from './data'
import ExoplanetExplorer3D from './components/ExoplanetExplorer3D'

type Section = 'Visão geral' | 'Explorador de exoplanetas' | 'Exploração 3D' | 'Sistemas estelares' | 'Comparador' | 'Biblioteca de pesquisa'

const navigation: { label: Section; icon: typeof LayoutDashboard }[] = [
  { label: 'Visão geral', icon: LayoutDashboard },
  { label: 'Explorador de exoplanetas', icon: Orbit },
  { label: 'Exploração 3D', icon: Globe2 },
  { label: 'Sistemas estelares', icon: Globe2 },
  { label: 'Comparador', icon: Activity },
  { label: 'Biblioteca de pesquisa', icon: Bookmark },
]

const demonstrationPlanets: Planet[] = [
  { pl_name: 'TOI-700 d', hostname: 'TOI-700', discoverymethod: 'Transit', disc_year: 2020, pl_rade: 1.14, pl_bmasse: 1.72, pl_orbper: 37.42, pl_eqt: 269, sy_dist: 31.1 },
  { pl_name: 'TRAPPIST-1 e', hostname: 'TRAPPIST-1', discoverymethod: 'Transit', disc_year: 2017, pl_rade: 0.92, pl_bmasse: 0.69, pl_orbper: 6.1, pl_eqt: 251, sy_dist: 12.4 },
  { pl_name: 'Proxima Cen b', hostname: 'Proxima Cen', discoverymethod: 'Velocidade radial', disc_year: 2016, pl_rade: null, pl_bmasse: 1.07, pl_orbper: 11.19, pl_eqt: null, sy_dist: 1.3 },
  { pl_name: 'Kepler-186 f', hostname: 'Kepler-186', discoverymethod: 'Trânsito', disc_year: 2014, pl_rade: 1.17, pl_bmasse: null, pl_orbper: 129.94, pl_eqt: 188, sy_dist: 177.6 },
  { pl_name: '51 Pegasi b', hostname: '51 Peg', discoverymethod: 'Velocidade radial', disc_year: 1995, pl_rade: null, pl_bmasse: 150, pl_orbper: 4.23, pl_eqt: 1250, sy_dist: 15.6 },
]

const methodName = (value: string | null) => {
  if (!value) return 'Não informado'
  const names: Record<string, string> = {
    Transit: 'Trânsito', 'Radial Velocity': 'Velocidade radial',
    'Imaging': ' imageamento', 'Microlensing': 'Microlente gravitacional',
    'Eclipse Timing Variations': 'Variação no tempo de eclipse',
    'Pulsar Timing': 'Temporização de pulsares',
  }
  return names[value] ?? value
}

function App() {
  const [planets, setPlanets] = useState<Planet[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [usingDemo, setUsingDemo] = useState(false)
  const [search, setSearch] = useState('')
  const [active, setActive] = useState<Section>('Visão geral')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState('Todos os métodos')
  const [selectedPlanet, setSelectedPlanet] = useState<Planet | null>(null)
  const [favorites, setFavorites] = useState<string[]>([])
  const [comparison, setComparison] = useState<string[]>([])
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('exoplanets-favorites')
      if (saved) setFavorites(JSON.parse(saved) as string[])
    } catch { /* armazenamento local indisponível */ }
    void loadPlanets()
  }, [])

  useEffect(() => {
    try { localStorage.setItem('exoplanets-favorites', JSON.stringify(favorites)) } catch { /* armazenamento local indisponível */ }
  }, [favorites])

  async function loadPlanets() {
    setLoading(true)
    setError('')
    try {
      const data = await fetchPlanets()
      setPlanets(data.map(p => ({ ...p, discoverymethod: methodName(p.discoverymethod) })))
      setUsingDemo(false)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar os dados científicos.')
      setPlanets(demonstrationPlanets)
      setUsingDemo(true)
    } finally { setLoading(false) }
  }

  const methods = useMemo(() => ['Todos os métodos', ...Array.from(new Set(planets.map(p => p.discoverymethod).filter((v): v is string => Boolean(v)))).sort()], [planets])
  const filtered = useMemo(() => planets.filter(p => {
    const matchesSearch = `${p.pl_name} ${p.hostname}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR'))
    return matchesSearch && (selectedMethod === 'Todos os métodos' || p.discoverymethod === selectedMethod)
  }), [planets, search, selectedMethod])
  const systems = useMemo(() => {
    const grouped = new Map<string, Planet[]>()
    planets.forEach(p => grouped.set(p.hostname, [...(grouped.get(p.hostname) ?? []), p]))
    return [...grouped.entries()].sort((a, b) => b[1].length - a[1].length)
  }, [planets])
  const transitCount = planets.filter(p => p.discoverymethod === 'Trânsito').length
  const years = planets.map(p => p.disc_year).filter((y): y is number => y !== null)
  const comparisonPlanets = planets.filter(p => comparison.includes(p.pl_name))
  const favoritePlanets = planets.filter(p => favorites.includes(p.pl_name))

  function toggleFavorite(name: string) {
    setFavorites(current => current.includes(name) ? current.filter(item => item !== name) : [...current, name])
  }
  function toggleComparison(name: string) {
    setComparison(current => current.includes(name) ? current.filter(item => item !== name) : current.length >= 4 ? current : [...current, name])
  }
  function exportCsv(rows: Planet[]) {
    const columns: (keyof Planet)[] = ['pl_name', 'hostname', 'discoverymethod', 'disc_year', 'pl_rade', 'pl_bmasse', 'pl_orbper', 'pl_eqt', 'sy_dist']
    const csv = [columns.join(';'), ...rows.map(row => columns.map(key => String(row[key] ?? '')).join(';'))].join('\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url; link.download = 'exoplanets-dados.csv'; link.click()
    URL.revokeObjectURL(url)
  }
  function go(section: Section) { setActive(section); setMobileOpen(false) }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Orbit size={21} /></div><div><strong>EXOPLANETS</strong><span>EXPLORADOR CIENTÍFICO</span></div><button className="icon-button close-mobile" onClick={() => setMobileOpen(false)} aria-label="Fechar menu"><X size={19} /></button></div>
      <div className="workspace-label">ESPAÇO DE PESQUISA</div>
      <nav className="main-nav">{navigation.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${active === label ? 'active' : ''}`} onClick={() => go(label)}><Icon size={18} /><span>{label}</span></button>)}</nav>
      <div className="sidebar-bottom">
        <div className="source-card"><div className="source-icon"><Database size={16} /></div><div><strong>Arquivo da NASA</strong><span>Fonte científica principal</span></div><span className="status-dot" /></div>
        <a className="sidebar-link" href="https://exoplanetarchive.ipac.caltech.edu/" target="_blank" rel="noreferrer"><CircleHelp size={16} /> Sobre os dados</a>
        <div className="profile"><div className="avatar">E</div><div><strong>Pesquisador</strong><span>Área de trabalho pessoal</span></div></div>
      </div>
    </aside>
    {mobileOpen && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setMobileOpen(false)} />}
    <main className="main-content">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Abrir menu"><Menu size={21} /></button><div className="breadcrumb"><span>Pesquisa</span><span className="crumb-divider">/</span><strong>{active}</strong></div><div className="topbar-actions"><div className="live-status"><span className="status-dot" /> {usingDemo ? 'MODO DE DEMONSTRAÇÃO' : 'CATÁLOGO CIENTÍFICO'}</div><button className="icon-button" aria-label="Ajuda" onClick={() => go('Biblioteca de pesquisa')}><CircleHelp size={18} /></button></div></header>
      <div className="page-wrap">
        <section className="welcome-row"><div><div className="eyebrow"><Sparkles size={13} /> CIÊNCIA ALÉM DO SISTEMA SOLAR</div><h1>{active}</h1><p className="page-subtitle">{pageDescription(active)}</p></div><button className="refresh-button" onClick={() => void loadPlanets()} disabled={loading}><RefreshCw size={15} className={loading ? 'spin' : ''} /> Atualizar dados</button></section>
        {error && <div className="notice"><strong>{usingDemo ? 'Exibindo dados demonstrativos' : 'Aviso'}</strong><span>{error}</span></div>}
        {active === 'Visão geral' && <Overview planets={planets} loading={loading} systems={systems.length} transitCount={transitCount} years={years} recent={[...planets].sort((a,b)=>(b.disc_year??0)-(a.disc_year??0)).slice(0,6)} onExplore={() => go('Explorador de exoplanetas')} onSelect={setSelectedPlanet} />}
        {active === 'Explorador de exoplanetas' && <section className="section-panel view-panel"><div className="section-heading"><div><span className="eyebrow">CATÁLOGO DE PLANETAS</span><h3>Explorar exoplanetas</h3></div><button className="action-button" onClick={() => exportCsv(filtered)}><Download size={15} /> Exportar CSV</button></div><div className="table-toolbar"><div className="search-box"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar planeta ou estrela hospedeira..." /></div><label className="filter-select"><SlidersHorizontal size={15} /><select value={selectedMethod} onChange={e => setSelectedMethod(e.target.value)}>{methods.map(m => <option key={m}>{m}</option>)}</select><ChevronDown size={14} /></label></div><PlanetTable planets={filtered} onSelect={setSelectedPlanet} favorites={favorites} onFavorite={toggleFavorite} comparison={comparison} onCompare={toggleComparison} /><div className="table-footer"><span>Exibindo {filtered.length} de {planets.length} registros</span><span>Fonte: Arquivo de Exoplanetas da NASA</span></div></section>}
        {active === 'Exploração 3D' && <ExoplanetExplorer3D planets={planets} />}
        {active === 'Sistemas estelares' && <section className="section-panel view-panel"><div className="section-heading"><div><span className="eyebrow">ESTRELAS HOSPEDEIRAS</span><h3>{systems.length} sistemas identificados</h3></div></div><div className="system-grid">{systems.map(([star, members]) => <article className="system-item" key={star}><div className="system-icon"><Star size={20} /></div><div className="system-info"><h4>{star}</h4><p>{members.length} {members.length === 1 ? 'planeta catalogado' : 'planetas catalogados'}</p><div className="system-planets">{members.map(p => <button key={p.pl_name} onClick={() => setSelectedPlanet(p)}>{p.pl_name}</button>)}</div></div><span className="system-distance">{members[0].sy_dist == null ? 'Distância não informada' : `${formatValue(members[0].sy_dist)} pc`}</span></article>)}</div></section>}
        {active === 'Comparador' && <section className="section-panel view-panel"><div className="section-heading"><div><span className="eyebrow">ANÁLISE LADO A LADO</span><h3>Comparar propriedades planetárias</h3></div><span className="selection-count">{comparison.length}/4 selecionados</span></div><div className="compare-picker"><div className="search-box"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Localizar planeta para adicionar..." /></div><div className="compare-options">{planets.filter(p => p.pl_name.toLowerCase().includes(search.toLowerCase()) || p.hostname.toLowerCase().includes(search.toLowerCase())).slice(0,12).map(p => <button key={p.pl_name} className={comparison.includes(p.pl_name) ? 'compare-option selected' : 'compare-option'} onClick={() => toggleComparison(p.pl_name)}><span>{p.pl_name}<small>{p.hostname}</small></span>{comparison.includes(p.pl_name) ? <Check size={16} /> : <span className="add-mark">+</span>}</button>)}</div></div>{comparisonPlanets.length > 0 ? <div className="comparison-table"><table><thead><tr><th>PROPRIEDADE</th>{comparisonPlanets.map(p => <th key={p.pl_name}>{p.pl_name}</th>)}</tr></thead><tbody>{comparisonRows(comparisonPlanets).map(row => <tr key={row.label}><td>{row.label}</td>{row.values.map((value,i) => <td key={i}>{value}</td>)}</tr>)}</tbody></table></div> : <div className="empty-library"><Orbit size={28} /><strong>Nenhum planeta selecionado</strong><p>Escolha até quatro planetas na lista acima para comparar suas propriedades.</p></div>}</section>}
        {active === 'Biblioteca de pesquisa' && <section className="section-panel view-panel"><div className="section-heading"><div><span className="eyebrow">SEU ESPAÇO CIENTÍFICO</span><h3>Planetas salvos</h3></div><button className="action-button" onClick={() => exportCsv(favoritePlanets)} disabled={!favoritePlanets.length}><Download size={15} /> Exportar biblioteca</button></div><p className="library-intro">Seus favoritos ficam salvos neste navegador. Use o ícone de estrela no catálogo para guardar planetas para consultar depois.</p>{favoritePlanets.length ? <PlanetTable planets={favoritePlanets} onSelect={setSelectedPlanet} favorites={favorites} onFavorite={toggleFavorite} comparison={comparison} onCompare={toggleComparison} /> : <div className="empty-library"><Bookmark size={28} /><strong>Sua biblioteca está vazia</strong><p>Salve exoplanetas no Explorador para montar sua coleção de pesquisa.</p><button className="hero-button" onClick={() => go('Explorador de exoplanetas')}>Abrir explorador</button></div>}</section>}
        <footer className="page-footer"><span>EXOPLANETS é um projeto científico independente e educacional.</span><span>{lastUpdated ? `Dados atualizados às ${lastUpdated.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}` : 'Aguardando conexão com o arquivo científico'}</span></footer>
      </div>
    </main>
    {selectedPlanet && <div className="modal-backdrop" onClick={() => setSelectedPlanet(null)}><section className="planet-modal" onClick={e => e.stopPropagation()}><button className="icon-button modal-close" onClick={() => setSelectedPlanet(null)} aria-label="Fechar"><X size={19} /></button><span className="eyebrow">PERFIL DO EXOPLANETA</span><div className="modal-planet-art"><div className="modal-planet" /></div><h2>{selectedPlanet.pl_name}</h2><p className="modal-host">Orbita a estrela {selectedPlanet.hostname}</p><div className="modal-stats"><Detail label="Raio" value={selectedPlanet.pl_rade == null ? 'Não informado' : `${formatValue(selectedPlanet.pl_rade)} raios terrestres`} /><Detail label="Massa" value={selectedPlanet.pl_bmasse == null ? 'Não informado' : `${formatValue(selectedPlanet.pl_bmasse)} massas terrestres`} /><Detail label="Período orbital" value={selectedPlanet.pl_orbper == null ? 'Não informado' : `${formatValue(selectedPlanet.pl_orbper)} dias`} /><Detail label="Temperatura de equilíbrio" value={selectedPlanet.pl_eqt == null ? 'Não informado' : `${formatValue(selectedPlanet.pl_eqt,0)} K`} /><Detail label="Ano da descoberta" value={String(selectedPlanet.disc_year ?? 'Não informado')} /><Detail label="Método de descoberta" value={selectedPlanet.discoverymethod ?? 'Não informado'} /><Detail label="Distância" value={selectedPlanet.sy_dist == null ? 'Não informada' : `${formatValue(selectedPlanet.sy_dist)} parsecs`} /></div><p className="modal-note">Os valores são provenientes do Arquivo de Exoplanetas da NASA. Medições ausentes são indicadas como não informadas. Dados demonstrativos não representam uma consulta ao vivo.</p><div className="modal-actions"><button className="action-button" onClick={() => toggleFavorite(selectedPlanet.pl_name)}><Star size={15} /> {favorites.includes(selectedPlanet.pl_name) ? 'Remover dos favoritos' : 'Salvar nos favoritos'}</button><button className="action-button" onClick={() => toggleComparison(selectedPlanet.pl_name)}><Activity size={15} /> {comparison.includes(selectedPlanet.pl_name) ? 'Remover comparação' : 'Adicionar à comparação'}</button></div></section></div>}
  </div>
}

function pageDescription(section: Section) {
  const descriptions: Record<Section,string> = {
    'Visão geral': 'Uma visão científica dos mundos descobertos fora do Sistema Solar.',
    'Explorador de exoplanetas': 'Pesquise, filtre e consulte propriedades de planetas confirmados.',
    'Exploração 3D': 'Observe representações tridimensionais e consulte parâmetros científicos dos exoplanetas.',
    'Sistemas estelares': 'Explore estrelas hospedeiras e os planetas associados a cada sistema.',
    'Comparador': 'Compare características físicas e orbitais de até quatro exoplanetas.',
    'Biblioteca de pesquisa': 'Organize planetas favoritos e exporte seus dados para análise.',
  }
  return descriptions[section]
}
function Overview({planets,loading,systems,transitCount,years,recent,onExplore,onSelect}:{planets:Planet[];loading:boolean;systems:number;transitCount:number;years:number[];recent:Planet[];onExplore:()=>void;onSelect:(p:Planet)=>void}) {
  return <>
    <section className="hero-panel"><div className="hero-copy"><span className="hero-kicker">OBSERVATÓRIO DIGITAL • EXPLORAÇÃO EXOPLANETÁRIA</span><h2>O universo<br />não termina <em>aqui.</em></h2><p>Investigue mundos além do Sistema Solar com dados astronômicos, visualização tridimensional e ferramentas de análise científica.</p><button className="hero-button" onClick={onExplore}>Iniciar exploração <ChevronRight size={16} /></button></div><div className="hero-art" aria-label="Ilustração artística de um exoplaneta"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="planet-glow" /><div className="planet-sphere" /><div className="hero-star star-a" /><div className="hero-star star-b" /><div className="hero-star star-c" /><div className="planet-caption"><span>01 / 04</span><strong>MUNDOS DISTANTES</strong></div></div></section>
    <section className="stats-grid"><StatCard label="PLANETAS NO CATÁLOGO" value={loading?'...':planets.length.toLocaleString('pt-BR')} detail="Registros de planetas confirmados" icon={<Orbit size={17}/>} /><StatCard label="SISTEMAS ESTELARES" value={loading?'...':systems.toLocaleString('pt-BR')} detail="Estrelas hospedeiras identificadas" icon={<Star size={17}/>} /><StatCard label="DESCOBERTAS POR TRÂNSITO" value={loading?'...':transitCount.toLocaleString('pt-BR')} detail="Detectados pelo método de trânsito" icon={<Activity size={17}/>} /><StatCard label="PERÍODO DE DESCOBERTAS" value={years.length?`${Math.min(...years)} a ${Math.max(...years)}`:'Não informado'} detail="Anos representados nesta consulta" icon={<Atom size={17}/>} /></section>
    <div className="overview-grid">
      <section className="section-panel recent-panel"><div className="section-heading"><div><span className="eyebrow">CATÁLOGO CIENTÍFICO</span><h3>Descobertas recentes</h3><p className="section-caption">Mundos identificados e registrados no catálogo</p></div><button className="text-button" onClick={onExplore}>Explorar catálogo <ChevronRight size={15}/></button></div><PlanetTable planets={recent} onSelect={onSelect} favorites={[]} onFavorite={()=>{}} comparison={[]} onCompare={()=>{}} compact /></section>
      <aside className="overview-aside">
        <section className="section-panel insight-panel"><div className="insight-orbit"><div className="insight-orbit-ring"/><div className="insight-orbit-core"><Orbit size={25}/></div><span className="insight-dot dot-one"/><span className="insight-dot dot-two"/></div><span className="eyebrow">NO RADAR CIENTÍFICO</span><h3>Um universo de possibilidades.</h3><p>Mais de uma forma de encontrar mundos. Cada método revela uma parte diferente dos sistemas planetários.</p><div className="insight-method"><span>Trânsito</span><strong>{loading?'...':transitCount.toLocaleString('pt-BR')}</strong></div><div className="insight-method"><span>Sistemas catalogados</span><strong>{loading?'...':systems.toLocaleString('pt-BR')}</strong></div></section>
        <section className="section-panel method-overview"><div className="section-heading"><div><span className="eyebrow">METODOLOGIA</span><h3>Como encontramos exoplanetas</h3></div><Telescope size={19}/></div><p>O trânsito mede pequenas variações no brilho de uma estrela. A velocidade radial observa seu movimento causado pela gravidade de um planeta.</p><a href="https://exoplanetarchive.ipac.caltech.edu/" target="_blank" rel="noreferrer" className="source-action">Consultar arquivo oficial da NASA <ExternalLink size={14}/></a></section>
      </aside>
    </div>
  </>
}
function PlanetTable({planets,onSelect,favorites,onFavorite,comparison,onCompare,compact=false}:{planets:Planet[];onSelect:(p:Planet)=>void;favorites:string[];onFavorite:(n:string)=>void;comparison:string[];onCompare:(n:string)=>void;compact?:boolean}) {
  return <div className="table-scroll"><table><thead><tr><th>EXOPLANETA</th><th>ESTRELA HOSPEDEIRA</th><th>ANO</th><th>RAIO</th><th>PERÍODO ORBITAL</th>{!compact&&<th>AÇÕES</th>}</tr></thead><tbody>{planets.map(p=><tr key={p.pl_name} className="planet-row"><td><button className="table-name" onClick={()=>onSelect(p)}><span className="mini-planet"/><strong>{p.pl_name}</strong></button></td><td>{p.hostname}</td><td>{p.disc_year??'Não informado'}</td><td>{p.pl_rade==null?'Não informado':`${formatValue(p.pl_rade)} R⊕`}</td><td>{p.pl_orbper==null?'Não informado':`${formatValue(p.pl_orbper)} dias`}</td>{!compact&&<td><div className="row-actions"><button className={favorites.includes(p.pl_name)?'small-icon active':'small-icon'} title="Salvar favorito" aria-label="Salvar favorito" onClick={()=>onFavorite(p.pl_name)}><Star size={15}/></button><button className={comparison.includes(p.pl_name)?'small-icon active':'small-icon'} title="Adicionar à comparação" aria-label="Adicionar à comparação" onClick={()=>onCompare(p.pl_name)}><Activity size={15}/></button><button className="small-icon" title="Ver detalhes" aria-label="Ver detalhes" onClick={()=>onSelect(p)}><ChevronRight size={15}/></button></div></td>}</tr>)}{!planets.length&&<tr><td colSpan={6} className="empty-state">Nenhum planeta encontrado.</td></tr>}</tbody></table></div>
}
function comparisonRows(planets:Planet[]) {
  const specs:{label:string;key:keyof Planet;suffix:string;digits?:number}[]=[{label:'Estrela hospedeira',key:'hostname',suffix:''},{label:'Raio',key:'pl_rade',suffix:' R⊕'},{label:'Massa',key:'pl_bmasse',suffix:' M⊕'},{label:'Período orbital',key:'pl_orbper',suffix:' dias'},{label:'Temperatura de equilíbrio',key:'pl_eqt',suffix:' K'},{label:'Distância',key:'sy_dist',suffix:' pc'},{label:'Ano da descoberta',key:'disc_year',suffix:''},{label:'Método',key:'discoverymethod',suffix:''}]
  return specs.map(s=>({label:s.label,values:planets.map(p=>{const v=p[s.key];return v==null?'Não informado':typeof v==='number'?`${formatValue(v,s.digits??2)}${s.suffix}`:String(v)})}))
}
function StatCard({label,value,detail,icon}:{label:string;value:string;detail:string;icon:React.ReactNode}) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><strong className="stat-value">{value}</strong><span className="stat-detail">{detail}</span></div> }
function Detail({label,value}:{label:string;value:string}) { return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div> }

export default App
