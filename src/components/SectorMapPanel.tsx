import { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Download, Globe, Map, Navigation, Orbit } from 'lucide-react';
import type { GeneratedPayload, MapPin } from '../types';
import {
  buildSectorMap,
  SECTOR_FACTION_COLORS,
  type OrbitalBody,
  type SectorNeighborMode,
  type SectorSystemNode,
  type SurfacePoi,
} from '../lib/sw5e/sectorMapData';
import type { PlanetJumpOverride } from '../lib/generators';
import { GalaxyAtlasView } from './GalaxyAtlasView';

type MapTab = 'atlas' | 'sector' | 'orbital' | 'surface';

interface SectorMapPanelProps {
  planet: GeneratedPayload;
  onJumpToSystem?: (override: PlanetJumpOverride) => void;
  mapPins?: MapPin[];
  onAddPin?: (pin: Omit<MapPin, 'id' | 'createdAt' | 'updatedAt'>) => Promise<boolean>;
  onUpdatePin?: (id: string, patch: Partial<Omit<MapPin, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<boolean>;
  onDeletePin?: (id: string) => Promise<boolean>;
}

function parsePlanetContext(planet: GeneratedPayload) {
  const parts = planet.subtitle.split('·').map((s) => s.trim());
  const region = parts[0] || 'Outer Rim';
  const biomeName = parts[1] || 'Arid Canyon & Salt Flats';
  const faction = parts[2] || 'Independent';

  const laneRow = planet.traitRows?.find((r) => r.label === 'Hyperlane & Security')?.value ?? '';
  const [routeClass, security] = laneRow.split('·').map((s) => s.trim());
  const starportRow = planet.traitRows?.find((r) => r.label === 'Starport & Dock Fee')?.value ?? '';
  const starportClass = starportRow.split('·')[0]?.trim();

  return {
    planetName: planet.title,
    region,
    biomeName,
    faction,
    routeClass,
    security,
    starportClass,
  };
}

export function SectorMapPanel({
  planet,
  onJumpToSystem,
  mapPins = [],
  onAddPin,
  onUpdatePin,
  onDeletePin,
}: SectorMapPanelProps) {
  const [tab, setTab] = useState<MapTab>('atlas');
  const [neighborMode, setNeighborMode] = useState<SectorNeighborMode>('lore');
  const [showZones, setShowZones] = useState(true);
  const [showRouteLabels, setShowRouteLabels] = useState(true);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const ctx = useMemo(() => parsePlanetContext(planet), [planet]);
  const statGrid = useMemo(() => {
    const statVal = planet.stats.find((s) => s.label === 'Sector Grid')?.value?.trim();
    if (statVal && /^[A-Z]-\d{1,2}$/i.test(statVal)) return statVal.toUpperCase();
    return undefined;
  }, [planet.stats]);
  const bundle = useMemo(
    () => buildSectorMap({ ...ctx, gridCoords: statGrid, neighborMode }),
    [ctx, statGrid, neighborMode]
  );
  const planetGrid = statGrid ?? bundle.gridCoords;

  const [selectedNodeId, setSelectedNodeId] = useState<string>('primary');
  const [selectedBodyId, setSelectedBodyId] = useState<string>('target');
  const [selectedPoiId, setSelectedPoiId] = useState<string>('starport');

  useEffect(() => {
    setSelectedNodeId('primary');
    setSelectedBodyId('target');
    setSelectedPoiId('starport');
  }, [bundle.seed, bundle.neighborMode]);

  const selectedNode: SectorSystemNode =
    bundle.nodes.find((n) => n.id === selectedNodeId) ?? bundle.nodes[0];
  const selectedBody: OrbitalBody =
    bundle.orbitalBodies.find((b) => b.id === selectedBodyId) ?? bundle.orbitalBodies[2];
  const selectedPoi: SurfacePoi =
    bundle.surface.pois.find((p) => p.id === selectedPoiId) ?? bundle.surface.pois[0];

  const handleDownloadSvg = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svg);
    if (!source.includes('xmlns="http://www.w3.org/2000/svg"')) {
      source = source.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = planet.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = `${safeName}-${tab}-map.svg`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const asteroidDots = useMemo(() => {
    const out: { x: number; y: number; r: number }[] = [];
    const count = 46;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (bundle.seed % 7) * 0.1;
      const jitter = ((bundle.seed + i * 37) % 13) - 6;
      const dist = 174 + jitter;
      out.push({
        x: Math.round(420 + Math.cos(ang) * dist * 1.15),
        y: Math.round(220 + Math.sin(ang) * dist * 0.72),
        r: (i % 3 === 0 ? 1.8 : 1.1),
      });
    }
    return out;
  }, [bundle.seed]);

  const primaryTone = SECTOR_FACTION_COLORS[ctx.faction] ?? SECTOR_FACTION_COLORS.Independent;

  return (
    <section className="rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden">
      {/* Header & Controls */}
      <div className="flex flex-col gap-3 border-b border-[#1E2532] px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h3 className="font-display text-base font-semibold text-[#F5F6F8]">
              Galaxy Atlas & Local Maps
            </h3>
            <span className="text-xs text-[#8D97A6]">
              {bundle.sectorName} · Grid <span className="font-mono tabular-nums text-[#D99B38]">{planetGrid}</span> · {bundle.starClass.code} Star
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#7F8A9B]">
            Locate worlds on the full Star Wars galaxy maps, or inspect local hyperlanes, orbits, and surface districts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex h-9 items-center gap-1 rounded-lg border border-[#283141] bg-[#0C0F14] p-1">
            {(
              [
                { id: 'atlas', label: 'Galaxy Atlas', icon: Globe },
                { id: 'sector', label: 'Sector Chart', icon: Compass },
                { id: 'orbital', label: 'Orbital System', icon: Orbit },
                { id: 'surface', label: 'Surface Map', icon: Map },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex h-full items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1F2735] text-[#F5F6F8]'
                      : 'text-[#8D97A6] hover:text-[#D6DCE5]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#D99B38]' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {tab !== 'atlas' && (
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#2B3444] bg-[#171C26] px-3 text-xs font-medium text-[#E5E8EE] transition-colors hover:border-[#3D495F] hover:bg-[#1E2532] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export SVG</span>
            </button>
          )}
        </div>
      </div>

      {/* Map Viewport + Right Inspector */}
      {tab === 'atlas' ? (
        <GalaxyAtlasView
          planetName={planet.title}
          planetGrid={planetGrid}
          planetRegion={ctx.region}
          onJumpToSystem={onJumpToSystem}
          mapPins={mapPins}
          onAddPin={onAddPin}
          onUpdatePin={onUpdatePin}
          onDeletePin={onDeletePin}
        />
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 flex flex-col border-b lg:border-b-0 lg:border-r border-[#1E2532] bg-[#0B0F16]">
          <div className="relative w-full aspect-[21/11] bg-[#0B0F16]">
            {tab === 'sector' && (
              <svg
                ref={svgRef}
                viewBox="0 0 840 440"
                className="h-full w-full select-none"
                role="img"
                aria-label={`Sector hyperlane chart centered on ${planet.title}`}
              >
                <defs>
                  <pattern id="sectorGrid" width="60" height="60" patternUnits="userSpaceOnUse">
                    <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#18202D" strokeWidth="0.75" />
                  </pattern>
                  <radialGradient id="primaryHalo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={primaryTone.dot} stopOpacity="0.22" />
                    <stop offset="100%" stopColor={primaryTone.dot} stopOpacity="0" />
                  </radialGradient>
                </defs>

                <rect width="840" height="440" fill="#0B0F16" />
                <rect width="840" height="440" fill="url(#sectorGrid)" />

                {/* Subtle Galactic Grid Coordinates */}
                {['A', 'B', 'C', 'D', 'E', 'F'].map((col, idx) => (
                  <text key={col} x={30 + idx * 140} y={18} fill="#465163" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    {bundle.gridCoords.split('-')[0]}-{idx + 1}
                  </text>
                ))}

                {/* Optional Faction Influence Zones */}
                {showZones &&
                  bundle.nodes.map((n) => {
                    const tone = SECTOR_FACTION_COLORS[n.faction] ?? SECTOR_FACTION_COLORS.Independent;
                    return (
                      <circle
                        key={`zone-${n.id}`}
                        cx={n.x}
                        cy={n.y}
                        r={n.isPrimary ? 78 : 48}
                        fill={tone.fill}
                        stroke={tone.stroke}
                        strokeOpacity="0.35"
                        strokeDasharray="3 4"
                        strokeWidth="1"
                      />
                    );
                  })}

                <circle cx={420} cy={220} r={88} fill="url(#primaryHalo)" />

                {/* Hyperlane Links */}
                {bundle.links.map((link) => {
                  const a = bundle.nodes.find((n) => n.id === link.from);
                  const b = bundle.nodes.find((n) => n.id === link.to);
                  if (!a || !b) return null;
                  const isConnectedToSelected = link.from === selectedNodeId || link.to === selectedNodeId;
                  const stroke =
                    link.routeType === 'major'
                      ? '#D99B38'
                      : link.routeType === 'secondary'
                        ? '#6D7A8E'
                        : '#9A84B5';
                  const dash =
                    link.routeType === 'major'
                      ? undefined
                      : link.routeType === 'secondary'
                        ? '6 4'
                        : '2 4';
                  const mx = Math.round((a.x + b.x) / 2);
                  const my = Math.round((a.y + b.y) / 2);
                  return (
                    <g key={`${link.from}-${link.to}`}>
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={stroke}
                        strokeWidth={isConnectedToSelected ? 2.2 : link.routeType === 'major' ? 1.8 : 1.15}
                        strokeOpacity={isConnectedToSelected ? 0.95 : 0.55}
                        strokeDasharray={dash}
                      />
                      {showRouteLabels && link.from === 'primary' && (
                        <g transform={`translate(${mx}, ${my})`}>
                          <rect x="-26" y="-8" width="52" height="16" rx="3" fill="#0B0F16" fillOpacity="0.88" />
                          <text
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#B3BCC9"
                            fontSize="9.5"
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            {link.travelTime}·DC{link.dc}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* System Nodes */}
                {bundle.nodes.map((n) => {
                  const tone = SECTOR_FACTION_COLORS[n.faction] ?? SECTOR_FACTION_COLORS.Independent;
                  const selected = n.id === selectedNodeId;
                  const labelY = n.y > 340 ? n.y - n.radius - 10 : n.y + n.radius + 15;
                  return (
                    <g
                      key={n.id}
                      onClick={() => setSelectedNodeId(n.id)}
                      className="cursor-pointer"
                    >
                      {selected && (
                        <circle
                          cx={n.x}
                          cy={n.y}
                          r={n.radius + 7}
                          fill="none"
                          stroke="#F5F6F8"
                          strokeWidth="1.5"
                          strokeOpacity="0.9"
                        />
                      )}
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={n.radius}
                        fill={n.isPrimary ? '#0B0F16' : tone.dot}
                        stroke={n.isPrimary ? '#D99B38' : '#0B0F16'}
                        strokeWidth={n.isPrimary ? 2.5 : 1.5}
                      />
                      {n.isPrimary && <circle cx={n.x} cy={n.y} r={5} fill={tone.dot} />}
                      <text
                        x={n.x}
                        y={labelY}
                        textAnchor="middle"
                        fill={selected || n.isPrimary ? '#F5F6F8' : '#C5CCD6'}
                        fontSize={n.isPrimary ? '12.5' : '11'}
                        fontWeight={n.isPrimary || selected ? '600' : '500'}
                        fontFamily="DM Sans, sans-serif"
                      >
                        {n.name}
                      </text>
                      <text
                        x={n.x}
                        y={labelY + 12}
                        textAnchor="middle"
                        fill={tone.dot}
                        fontSize="9"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {tone.short}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}

            {tab === 'orbital' && (
              <svg
                ref={svgRef}
                viewBox="0 0 840 440"
                className="h-full w-full select-none"
                role="img"
                aria-label={`Orbital system diagram for ${planet.title}`}
              >
                <defs>
                  <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={bundle.starClass.color} stopOpacity="1" />
                    <stop offset="45%" stopColor={bundle.starClass.color} stopOpacity="0.35" />
                    <stop offset="100%" stopColor={bundle.starClass.color} stopOpacity="0" />
                  </radialGradient>
                </defs>

                <rect width="840" height="440" fill="#0B0F16" />

                {/* Faint Polar Crosshairs */}
                <line x1="420" y1="20" x2="420" y2="420" stroke="#18202D" strokeWidth="0.75" />
                <line x1="60" y1="220" x2="780" y2="220" stroke="#18202D" strokeWidth="0.75" />

                {/* Elliptical Orbit Rings */}
                {[68, 118, 146, 174, 204].map((r) => (
                  <ellipse
                    key={`orb-${r}`}
                    cx="420"
                    cy="220"
                    rx={r * 1.15}
                    ry={r * 0.72}
                    fill="none"
                    stroke={r === 118 ? '#D99B38' : '#263042'}
                    strokeOpacity={r === 118 ? 0.55 : 0.75}
                    strokeWidth={r === 118 ? 1.2 : 0.9}
                    strokeDasharray={r === 174 ? '2 5' : r === 146 ? '4 4' : undefined}
                  />
                ))}

                {/* Asteroid Belt Particles */}
                {asteroidDots.map((dot, idx) => (
                  <circle key={idx} cx={dot.x} cy={dot.y} r={dot.r} fill="#6F7A8C" fillOpacity="0.55" />
                ))}

                {/* Star Halo */}
                <circle cx="420" cy="220" r="64" fill="url(#starGlow)" />

                {/* Orbital Bodies */}
                {bundle.orbitalBodies.map((body) => {
                  const rad = (body.angleDeg * Math.PI) / 180;
                  const x = body.orbitRadius === 0 ? 420 : Math.round(420 + Math.cos(rad) * body.orbitRadius * 1.15);
                  const y = body.orbitRadius === 0 ? 220 : Math.round(220 + Math.sin(rad) * body.orbitRadius * 0.72);
                  const selected = body.id === selectedBodyId;

                  return (
                    <g key={body.id} onClick={() => setSelectedBodyId(body.id)} className="cursor-pointer">
                      {selected && (
                        <circle
                          cx={x}
                          cy={y}
                          r={body.radius + 7}
                          fill="none"
                          stroke="#F5F6F8"
                          strokeWidth="1.4"
                        />
                      )}
                      {body.hasRing && (
                        <ellipse
                          cx={x}
                          cy={y}
                          rx={body.radius * 1.85}
                          ry={body.radius * 0.52}
                          fill="none"
                          stroke="#9AA4B2"
                          strokeOpacity="0.65"
                          strokeWidth="1.8"
                          transform={`rotate(-18 ${x} ${y})`}
                        />
                      )}
                      {body.kind === 'station' ? (
                        <rect
                          x={x - 5}
                          y={y - 5}
                          width="10"
                          height="10"
                          transform={`rotate(45 ${x} ${y})`}
                          fill={body.color}
                          stroke="#0B0F16"
                          strokeWidth="1.5"
                        />
                      ) : (
                        <circle
                          cx={x}
                          cy={y}
                          r={body.radius}
                          fill={body.color}
                          stroke={body.kind === 'target' ? '#F5F6F8' : '#0B0F16'}
                          strokeWidth={body.kind === 'target' ? 1.5 : 1.2}
                        />
                      )}
                      {body.moons &&
                        Array.from({ length: body.moons }, (_, m) => (
                          <circle
                            key={m}
                            cx={x + Math.cos(m * 2.1 + 0.6) * (body.radius + 8)}
                            cy={y + Math.sin(m * 2.1 + 0.6) * (body.radius + 5)}
                            r={2}
                            fill="#C5CCD6"
                          />
                        ))}
                      <text
                        x={x}
                        y={y + body.radius + 16}
                        textAnchor="middle"
                        fill={body.kind === 'target' || selected ? '#F5F6F8' : '#B3BCC9'}
                        fontSize={body.kind === 'target' ? '11.5' : '10'}
                        fontWeight={body.kind === 'target' || selected ? '600' : '400'}
                        fontFamily="DM Sans, sans-serif"
                      >
                        {body.name}
                      </text>
                    </g>
                  );
                })}

                <text x="20" y="24" fill="#6F7A8C" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                  {bundle.starClass.code} SYSTEM · {bundle.orbitalBodies.length - 1} BODIES
                </text>
              </svg>
            )}

            {tab === 'surface' && (
              <svg
                ref={svgRef}
                viewBox="0 0 840 440"
                className="h-full w-full select-none"
                role="img"
                aria-label={`Surface sector map of ${planet.title}`}
              >
                <defs>
                  <pattern id="surfGrid" width="70" height="70" patternUnits="userSpaceOnUse">
                    <path d="M 70 0 L 0 0 0 70" fill="none" stroke={bundle.palette.contour} strokeOpacity="0.4" strokeWidth="0.7" />
                  </pattern>
                </defs>

                <rect width="840" height="440" fill={bundle.palette.base} />
                <rect width="840" height="440" fill="url(#surfGrid)" />

                {/* Terrain Contours or Urban Blocks */}
                {bundle.surface.urbanBlocks.map((blk, i) => (
                  <rect
                    key={i}
                    x={blk.x}
                    y={blk.y}
                    width={blk.w}
                    height={blk.h}
                    rx="2"
                    fill="#1C2330"
                    stroke={bundle.palette.contour}
                    strokeWidth="1"
                  />
                ))}

                {bundle.surface.contourPaths.map((d, i) => (
                  <path
                    key={i}
                    d={d}
                    fill={bundle.palette.terrainKind === 'asteroid' ? '#171C26' : 'none'}
                    stroke={bundle.palette.contour}
                    strokeWidth={bundle.palette.terrainKind === 'asteroid' ? 1.5 : 2}
                    strokeOpacity="0.85"
                  />
                ))}

                {bundle.surface.featurePaths.map((d, i) => (
                  <path
                    key={`feat-${i}`}
                    d={d}
                    fill="none"
                    stroke={bundle.palette.accent}
                    strokeOpacity="0.3"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                ))}

                {/* Surface Transit Routes */}
                {bundle.surface.paths.map((p) => {
                  const a = bundle.surface.pois.find((x) => x.id === p.from);
                  const b = bundle.surface.pois.find((x) => x.id === p.to);
                  if (!a || !b) return null;
                  const active = p.from === selectedPoiId || p.to === selectedPoiId;
                  const mx = Math.round((a.x + b.x) / 2);
                  const my = Math.round((a.y + b.y) / 2);
                  return (
                    <g key={`${p.from}-${p.to}`}>
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={active ? '#D99B38' : '#7D899B'}
                        strokeWidth={active ? 2.1 : 1.25}
                        strokeOpacity={active ? 0.95 : 0.55}
                        strokeDasharray={p.dashed ? '5 4' : undefined}
                      />
                      {showRouteLabels && (
                        <g transform={`translate(${mx}, ${my})`}>
                          <rect x="-28" y="-8" width="56" height="16" rx="3" fill={bundle.palette.base} fillOpacity="0.9" />
                          <text
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#B8C1CF"
                            fontSize="9"
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            {p.label}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* POIs */}
                {bundle.surface.pois.map((poi) => {
                  const selected = poi.id === selectedPoiId;
                  const color =
                    poi.kind === 'starport'
                      ? '#D99B38'
                      : poi.kind === 'garrison'
                        ? '#C95A4F'
                        : poi.kind === 'hazard'
                          ? '#C97B42'
                          : poi.kind === 'safehouse'
                            ? '#9A84B5'
                            : bundle.palette.accent;
                  return (
                    <g key={poi.id} onClick={() => setSelectedPoiId(poi.id)} className="cursor-pointer">
                      {selected && (
                        <circle cx={poi.x} cy={poi.y} r="19" fill="none" stroke="#F5F6F8" strokeWidth="1.5" />
                      )}
                      <circle cx={poi.x} cy={poi.y} r="13" fill="#0B0E13" stroke={color} strokeWidth="2" />
                      <text
                        x={poi.x}
                        y={poi.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#F5F6F8"
                        fontSize="9.5"
                        fontWeight="600"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {poi.code}
                      </text>
                      <text
                        x={poi.x}
                        y={poi.y + 26}
                        textAnchor="middle"
                        fill={selected ? '#F5F6F8' : '#C9D0DC'}
                        fontSize="10.5"
                        fontWeight={selected ? '600' : '500'}
                        fontFamily="DM Sans, sans-serif"
                      >
                        {poi.name}
                      </text>
                    </g>
                  );
                })}

                {/* District Header & Scale Bar */}
                <text x="20" y="24" fill="#9AA4B2" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                  {bundle.surface.districtName.toUpperCase()}
                </text>
                <g transform="translate(20, 412)">
                  <line x1="0" y1="0" x2="70" y2="0" stroke="#9AA4B2" strokeWidth="1.5" />
                  <line x1="0" y1="-4" x2="0" y2="4" stroke="#9AA4B2" strokeWidth="1.5" />
                  <line x1="70" y1="-4" x2="70" y2="4" stroke="#9AA4B2" strokeWidth="1.5" />
                  <text x="78" y="3.5" fill="#8D97A6" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    {bundle.surface.scaleLabel}
                  </text>
                </g>
                <g transform="translate(804, 34)">
                  <line x1="0" y1="14" x2="0" y2="-10" stroke="#9AA4B2" strokeWidth="1.2" />
                  <polygon points="0,-14 -4,-6 4,-6" fill="#D99B38" />
                  <text x="0" y="25" textAnchor="middle" fill="#9AA4B2" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                    N
                  </text>
                </g>
              </svg>
            )}
          </div>

          {/* Bottom Map Overlay Toggles + Plain Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E2532] bg-[#0F131A] px-5 py-2.5 text-xs text-[#8D97A6]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              {tab === 'sector' && (
                <>
                  <div
                    role="group"
                    aria-label="Neighbor system source"
                    className="flex h-7 items-center gap-0.5 rounded-md border border-[#283141] bg-[#0B0E13] p-0.5 mr-1"
                  >
                    {(
                      [
                        { id: 'lore', label: 'Lore Neighbors' },
                        { id: 'random', label: 'Random Neighbors' },
                      ] as const
                    ).map((opt) => {
                      const active = bundle.neighborMode === opt.id;
                      const disabled = opt.id === 'lore' && !bundle.hasLoreNeighbors;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => setNeighborMode(opt.id)}
                          className={`h-full rounded px-2 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            active
                              ? 'bg-[#1F2735] text-[#F5F6F8]'
                              : 'text-[#8D97A6] hover:text-[#D6DCE5]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-4 bg-[#D99B38]" /> Major Lane
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-4 border-t border-dashed border-[#6D7A8E]" /> Trade Spur
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-4 border-t border-dotted border-[#9A84B5]" /> Smuggler Run
                  </span>
                </>
              )}
              {tab === 'orbital' && (
                <span>Gold ring: primary world · Diamond: orbital station · Dots: debris belt</span>
              )}
              {tab === 'surface' && (
                <span>A1 Starport · B2 Security · C3 Cantina · D4 Market · E5 Industry · F6 Anomaly</span>
              )}
            </div>

            {tab !== 'orbital' && (
              <div className="flex items-center gap-4">
                {tab === 'sector' && (
                  <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-[#B3BCC9]">
                    <input
                      type="checkbox"
                      checked={showZones}
                      onChange={(e) => setShowZones(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#D99B38]"
                    />
                    <span>Faction zones</span>
                  </label>
                )}
                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-[#B3BCC9]">
                  <input
                    type="checkbox"
                    checked={showRouteLabels}
                    onChange={(e) => setShowRouteLabels(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#D99B38]"
                  />
                  <span>{tab === 'sector' ? 'Jump DCs' : 'Travel times'}</span>
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Right Detail Inspector */}
        <div className="lg:col-span-4 flex flex-col justify-between p-5 bg-[#11161F]">
          {tab === 'sector' && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-[#D99B38]">
                  {selectedNode.isPrimary
                    ? selectedNode.isLore
                      ? `Current Lore World · ${selectedNode.grid ?? planetGrid}`
                      : `Current System · ${selectedNode.grid ?? planetGrid}`
                    : selectedNode.isLore && selectedNode.lore
                      ? `Lore Neighbor · ${selectedNode.lore.continuity} · ${selectedNode.grid}`
                      : 'Procedural Neighbor'}
                </p>
                <h4 className="mt-0.5 font-display text-xl font-semibold text-[#F5F6F8]">
                  {selectedNode.name}
                </h4>
                <p className="mt-1 text-xs text-[#8D97A6]">
                  {selectedNode.faction} · {selectedNode.biome}
                </p>
              </div>

              <dl className="divide-y divide-[#1D2431] border-y border-[#1D2431] text-xs">
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#8D97A6]">Distance</dt>
                  <dd className="font-mono tabular-nums text-[#E5E8EE]">
                    {selectedNode.isPrimary ? '0.0 pc' : `${selectedNode.distancePc} pc`}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#8D97A6]">Hyperspace Jump</dt>
                  <dd className="font-mono tabular-nums text-[#E5E8EE]">{selectedNode.travelTime}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#8D97A6]">Astrogation Check</dt>
                  <dd className="font-mono tabular-nums text-[#D99B38]">DC {selectedNode.astrogationDc}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#8D97A6]">Fuel / Berth Est.</dt>
                  <dd className="font-mono tabular-nums text-[#E5E8EE]">
                    {selectedNode.isPrimary ? 'Docked' : `${selectedNode.fuelCostCr} cr`}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#8D97A6]">Security</dt>
                  <dd className="text-right text-[#E5E8EE]">{selectedNode.security}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#8D97A6]">Key Export</dt>
                  <dd className="text-right text-[#E5E8EE]">{selectedNode.exports}</dd>
                </div>
              </dl>

              <div>
                <div className="text-xs font-medium text-[#9AA4B2]">
                  {selectedNode.isLore ? 'Lore Hook' : 'Navigational Note'}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[#C5CCD6]">{selectedNode.hook}</p>
              </div>

              {!selectedNode.isPrimary && onJumpToSystem && (
                <button
                  type="button"
                  onClick={() =>
                    onJumpToSystem(
                      selectedNode.lore
                        ? {
                            name: selectedNode.lore.name,
                            region: selectedNode.lore.region,
                            biome: selectedNode.lore.biome,
                            grid: selectedNode.lore.grid,
                            faction: selectedNode.faction,
                            security: selectedNode.security,
                            isLore: true,
                            summary: selectedNode.lore.summary,
                            hook: selectedNode.lore.hook,
                            route: selectedNode.lore.route,
                            eraTag: selectedNode.lore.eraTag,
                            continuity: selectedNode.lore.continuity,
                          }
                        : {
                            name: selectedNode.name,
                            region: selectedNode.region,
                            biome: selectedNode.biome,
                            faction: selectedNode.faction,
                            security: selectedNode.security,
                            routeClass:
                              selectedNode.routeType === 'major'
                                ? 'Major Hyperlane'
                                : selectedNode.routeType === 'secondary'
                                  ? 'Secondary Trade Spur'
                                  : 'Backwater Drift',
                          }
                    )
                  }
                  className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#D99B38] px-4 text-xs font-semibold text-[#0B0E13] transition-colors hover:bg-[#E5AD4D] cursor-pointer"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Jump to {selectedNode.name}</span>
                </button>
              )}
            </div>
          )}

          {tab === 'orbital' && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-[#D99B38]">{selectedBody.label}</p>
                <h4 className="mt-0.5 font-display text-xl font-semibold text-[#F5F6F8]">
                  {selectedBody.name}
                </h4>
              </div>

              <dl className="divide-y divide-[#1D2431] border-y border-[#1D2431] text-xs">
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#8D97A6]">Approach Check</dt>
                  <dd className="font-mono tabular-nums text-[#D99B38]">{selectedBody.checkDc}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#8D97A6]">Moons / Satellites</dt>
                  <dd className="font-mono tabular-nums text-[#E5E8EE]">{selectedBody.moons ?? 0}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#8D97A6]">Ring System</dt>
                  <dd className="text-[#E5E8EE]">{selectedBody.hasRing ? 'Present' : 'None'}</dd>
                </div>
              </dl>

              <div>
                <div className="text-xs font-medium text-[#9AA4B2]">Orbital Readout</div>
                <p className="mt-1 text-sm leading-relaxed text-[#C5CCD6]">{selectedBody.detail}</p>
              </div>
              <div>
                <div className="text-xs font-medium text-[#9AA4B2]">Hazard</div>
                <p className="mt-1 text-sm leading-relaxed text-[#B8C1CF]">{selectedBody.hazard}</p>
              </div>
            </div>
          )}

          {tab === 'surface' && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-[#D99B38]">
                  Waypoint {selectedPoi.code} · {bundle.surface.districtName}
                </p>
                <h4 className="mt-0.5 font-display text-xl font-semibold text-[#F5F6F8]">
                  {selectedPoi.name}
                </h4>
              </div>

              <div className="space-y-3 border-y border-[#1D2431] py-3 text-sm">
                <p className="leading-relaxed text-[#C5CCD6]">{selectedPoi.summary}</p>
                <div>
                  <div className="text-xs font-medium text-[#8D97A6]">Local Contact</div>
                  <p className="mt-0.5 text-sm text-[#E5E8EE]">{selectedPoi.contact}</p>
                </div>
                <div>
                  <div className="text-xs font-medium text-[#8D97A6]">Suggested Check</div>
                  <p className="mt-0.5 font-mono text-xs text-[#D99B38]">{selectedPoi.skillCheck}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-medium text-[#8D97A6]">Jump to district marker</div>
                <div className="flex flex-wrap gap-1.5">
                  {bundle.surface.pois.map((poi) => (
                    <button
                      key={poi.id}
                      type="button"
                      onClick={() => setSelectedPoiId(poi.id)}
                      className={`h-7 rounded-md border px-2 font-mono text-xs transition-colors cursor-pointer ${
                        poi.id === selectedPoiId
                          ? 'border-[#D99B38]/60 bg-[#D99B38]/15 text-[#F5D28E]'
                          : 'border-[#283141] bg-[#151B25] text-[#9AA4B2] hover:text-[#E5E8EE]'
                      }`}
                    >
                      {poi.code}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      )}
    </section>
  );
}
