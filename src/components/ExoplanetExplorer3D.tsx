import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { Activity, Info, RotateCcw, Search, ZoomIn, ZoomOut } from 'lucide-react'
import type { Planet } from '../data'
import { formatValue } from '../data'

type Props = { planets: Planet[] }

function classifyPlanet(planet: Planet) {
  if ((planet.pl_bmasse ?? 0) >= 30 || (planet.pl_rade ?? 0) >= 3.5) return 'gigante'
  if ((planet.pl_eqt ?? 999) > 900) return 'quente'
  if ((planet.pl_eqt ?? 999) < 230) return 'gelado'
  return 'rochoso'
}

function createSurfaceTexture(planet: Planet) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const context = canvas.getContext('2d')
  if (!context) return new THREE.CanvasTexture(canvas)
  const image = context.createImageData(canvas.width, canvas.height)
  const type = classifyPlanet(planet)
  const palettes: Record<string, [number, number, number][]> = {
    gigante: [[20, 32, 55], [83, 104, 132], [181, 151, 119], [51, 68, 95]],
    quente: [[42, 19, 22], [130, 48, 34], [220, 119, 58], [78, 32, 28]],
    gelado: [[19, 43, 67], [74, 126, 157], [194, 218, 226], [46, 83, 112]],
    rochoso: [[26, 43, 51], [75, 105, 112], [151, 164, 153], [48, 68, 78]],
  }
  const palette = palettes[type]
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const i = (y * canvas.width + x) * 4
      const wave = Math.sin(x * 0.018 + Math.sin(y * 0.035) * 2.4) * 0.23
        + Math.sin(y * 0.061 + x * 0.004) * 0.16
        + Math.sin(x * 0.043 + y * 0.019) * 0.11
      const grain = Math.sin(x * 12.9898 + y * 78.233) * 0.045
      const value = Math.max(0, Math.min(0.999, 0.5 + wave + grain))
      const band = Math.min(2, Math.floor(value * 3))
      const blend = value * 3 - band
      const a = palette[band]
      const b = palette[band + 1]
      const turbulence = type === 'gigante' ? Math.sin(y * 0.11 + Math.sin(x * 0.025) * 3) * 0.12 : 0
      image.data[i] = Math.max(0, Math.min(255, a[0] + (b[0] - a[0]) * blend + turbulence * 70))
      image.data[i + 1] = Math.max(0, Math.min(255, a[1] + (b[1] - a[1]) * blend + turbulence * 55))
      image.data[i + 2] = Math.max(0, Math.min(255, a[2] + (b[2] - a[2]) * blend + turbulence * 45))
      image.data[i + 3] = 255
    }
  }
  context.putImageData(image, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function PlanetMesh({ planet, autoRotate }: { planet: Planet; autoRotate: boolean }) {
  const group = useRef<THREE.Group>(null)
  const texture = useMemo(
    () => createSurfaceTexture(planet),
    [planet.pl_name, planet.pl_eqt, planet.pl_rade, planet.pl_bmasse],
  )
  const type = classifyPlanet(planet)
  const atmosphereColor = type === 'quente' ? '#e58b63' : type === 'gelado' ? '#79c7e8' : type === 'gigante' ? '#c2a77d' : '#83bce5'

  useFrame((_, delta) => {
    if (autoRotate && group.current) group.current.rotation.y += delta * 0.12
  })

  return <group ref={group}>
    <mesh>
      <sphereGeometry args={[1.42, 96, 96]} />
      <meshPhysicalMaterial map={texture} roughness={type === 'gigante' ? 0.72 : 0.9} metalness={0.03} clearcoat={0.22} clearcoatRoughness={0.65} />
    </mesh>
    <mesh scale={1.055}>
      <sphereGeometry args={[1.42, 64, 64]} />
      <meshBasicMaterial color={atmosphereColor} transparent opacity={0.075} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  </group>
}

function CameraZoom({ zoom }: { zoom: number }) {
  const { camera } = useThree()
  useEffect(() => {
    camera.position.set(0, 0.7, zoom)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }, [camera, zoom])
  return null
}

function OrbitalScene({ planet, autoRotate, zoom }: { planet: Planet; autoRotate: boolean; zoom: number }) {
  const starColor = '#f5d7a0'
  return <>
    <color attach="background" args={['#050a13']} />
    <fog attach="fog" args={['#050a13', 11, 23]} />
    <ambientLight intensity={0.45} />
    <directionalLight position={[4, 2.5, 3]} intensity={2.1} color="#d9eaff" />
    <pointLight position={[4.5, 0, 0]} intensity={38} distance={14} color={starColor} />
    <mesh position={[4.5, 0, 0]}>
      <sphereGeometry args={[0.34, 32, 32]} />
      <meshBasicMaterial color={starColor} />
    </mesh>
    <mesh position={[4.5, 0, 0]} scale={1.8}>
      <sphereGeometry args={[0.34, 32, 32]} />
      <meshBasicMaterial color="#f4c77b" transparent opacity={0.1} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[4.5, 0.006, 8, 180]} />
      <meshBasicMaterial color="#7898bc" transparent opacity={0.36} />
    </mesh>
    <PlanetMesh planet={planet} autoRotate={autoRotate} />
    <Stars radius={35} depth={24} count={1800} factor={3} saturation={0.15} fade speed={0.25} />
    <CameraZoom zoom={zoom} />
    <OrbitControls makeDefault enableDamping dampingFactor={0.07} minDistance={2.2} maxDistance={9} enablePan={false} />
  </>
}

export default function ExoplanetExplorer3D({ planets }: Props) {
  const [selectedName, setSelectedName] = useState(planets[0]?.pl_name ?? '')
  const [search, setSearch] = useState('')
  const [autoRotate, setAutoRotate] = useState(true)
  const [zoom, setZoom] = useState(4.8)
  const selected = planets.find(p => p.pl_name === selectedName) ?? planets[0]
  const filtered = planets.filter(p => `${p.pl_name} ${p.hostname}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR')))
  const type = selected ? classifyPlanet(selected) : 'rochoso'
  const typeLabel: Record<string, string> = { gigante: 'Gigante gasoso', quente: 'Mundo de alta temperatura', gelado: 'Mundo frio', rochoso: 'Representação rochosa' }

  if (!selected) return <section className="section-panel"><p>Nenhum planeta disponível para visualização.</p></section>

  return <section className="viewer-layout">
    <div className="viewer-main">
      <div className="viewer-toolbar">
        <div><span className="eyebrow">LABORATÓRIO VISUAL</span><h3>Visualizador tridimensional</h3></div>
        <span className="viewer-mode"><span className="status-dot" /> CENA INTERATIVA</span>
      </div>
      <div className="viewer-canvas">
        <Canvas camera={{ position: [0, 0.7, 4.8], fov: 42 }} dpr={[1, 1.7]} gl={{ antialias: true, alpha: false }}>
          <OrbitalScene planet={selected} autoRotate={autoRotate} zoom={zoom} />
        </Canvas>
        <div className="viewer-overlay viewer-overlay-top"><span>REPRESENTAÇÃO ARTÍSTICA 3D</span><span>{typeLabel[type]}</span></div>
        <div className="viewer-overlay viewer-overlay-bottom"><span>Arraste para girar</span><span>Roda do mouse para aproximar</span></div>
      </div>
      <div className="viewer-controls">
        <button className={autoRotate ? 'viewer-control active' : 'viewer-control'} onClick={() => setAutoRotate(v => !v)}><RotateCcw size={15} /> {autoRotate ? 'Pausar rotação' : 'Ativar rotação'}</button>
        <button className="viewer-control" onClick={() => setZoom(v => Math.max(2.8, v - 0.6))}><ZoomIn size={15} /> Aproximar</button>
        <button className="viewer-control" onClick={() => setZoom(v => Math.min(7.5, v + 0.6))}><ZoomOut size={15} /> Afastar</button>
        <button className="viewer-control" onClick={() => setZoom(4.8)}><RotateCcw size={15} /> Redefinir câmera</button>
      </div>
      <p className="viewer-disclaimer"><Info size={14} /> Modelo visual ilustrativo, gerado proceduralmente. Não representa uma fotografia nem uma reconstrução confirmada da superfície do exoplaneta.</p>
    </div>
    <aside className="viewer-sidebar">
      <div className="viewer-info-block">
        <span className="eyebrow">SELECIONAR OBJETO</span>
        <div className="search-box viewer-search"><Search size={15} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar planeta ou estrela..." /></div>
        <div className="viewer-planet-list">{filtered.slice(0, 7).map(p => <button key={p.pl_name} className={p.pl_name === selected.pl_name ? 'viewer-planet-option selected' : 'viewer-planet-option'} onClick={() => setSelectedName(p.pl_name)}><span className="viewer-planet-dot" /><span>{p.pl_name}<small>{p.hostname}</small></span></button>)}</div>
      </div>
      <div className="viewer-info-block selected-object">
        <span className="eyebrow">OBJETO EM FOCO</span>
        <h2>{selected.pl_name}</h2>
        <p>Estrela hospedeira: <strong>{selected.hostname}</strong></p>
        <span className="classification-label">{typeLabel[type]}</span>
      </div>
      <div className="viewer-info-block">
        <div className="viewer-section-title"><Activity size={15} /><strong>Parâmetros científicos</strong></div>
        <div className="viewer-metrics">
          <Metric label="Raio" value={selected.pl_rade == null ? 'Não informado' : `${formatValue(selected.pl_rade)} R⊕`} />
          <Metric label="Massa" value={selected.pl_bmasse == null ? 'Não informado' : `${formatValue(selected.pl_bmasse)} M⊕`} />
          <Metric label="Período orbital" value={selected.pl_orbper == null ? 'Não informado' : `${formatValue(selected.pl_orbper)} dias`} />
          <Metric label="Temperatura de equilíbrio" value={selected.pl_eqt == null ? 'Não informada' : `${formatValue(selected.pl_eqt, 0)} K`} />
          <Metric label="Ano da descoberta" value={String(selected.disc_year ?? 'Não informado')} />
          <Metric label="Distância" value={selected.sy_dist == null ? 'Não informada' : `${formatValue(selected.sy_dist)} pc`} />
        </div>
      </div>
      <div className="viewer-info-block science-note"><strong>Como interpretar</strong><p>O tipo visual é uma aproximação didática baseada nos parâmetros disponíveis. A aparência real, composição e condições da superfície não são conhecidas apenas por esses valores.</p></div>
    </aside>
  </section>
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="viewer-metric"><span>{label}</span><strong>{value}</strong></div>
}
