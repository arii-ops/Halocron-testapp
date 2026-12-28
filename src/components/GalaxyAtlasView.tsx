import { useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { Crosshair, MapPin as MapPinIcon, Maximize2, Minus, Navigation, Plus, Route, Search, Trash2 } from 'lucide-react';
import {
  findNearbyCanonWorlds,
  findWorldsInGrid,
  GALAXY_MAPS,
  getRegionForGrid,
  gridDistanceSquares,
  gridToRectPercent,
  LORE_WORLDS,
  MAJOR_TRADE_ROUTES,
  matchesContinuityFilter,
  pointToGridCoord,
  type CanonWorldRef,
  type ContinuityFilter,
  type GalaxyMapEdition,
} from '../lib/sw5e/galaxyAtlasData';
import { SPACE_TRAVEL_EVENTS, type TravelEventTemplate } from '../lib/sw5e/travelEventsData';
import { UNIFIED_FACTIONS } from '../lib/sw5e/playabilityData';
import type { PlanetJumpOverride } from '../lib/generators';
import type { MapPin, MapPinStyle } from '../types';

type InspectorTab = 'lore' | 'routes' | 'pins';

interface GalaxyAtlasViewProps {
  planetName: string;
  planetGrid: string;
  planetRegion: string;
  onJumpToSystem?: (override: PlanetJumpOverride) => void;
  mapPins?: MapPin[];
  onAddPin?: (pin: Omit<MapPin, 'id' | 'createdAt' | 'updatedAt'>) => Promise<boolean>;
  onUpdatePin?: (id: string, patch: Partial<Omit<MapPin, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<boolean>;
  onDeletePin?: (id: string) => Promise<boolean>;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 4.2;

const HYPERDRIVE_CLASSES = [
  { value: 0.5, label: 'Class 0.5 (Elite / Smuggler)' },
  { value: 1.0, label: 'Class 1.0 (Military / Fast)' },
  { value: 1.5, label: 'Class 1.5 (Upgraded Freighter)' },
  { value: 2.0, label: 'Class 2.0 (Standard Freighter)' },
  { value: 3.0, label: 'Class 3.0 (Heavy Hauler)' },
  { value: 4.0, label: 'Class 4.0 (Older Bulk Ship)' },
];

const PIN_STYLE_LABELS: Record<MapPinStyle, string> = {
  base: 'Base / Safehouse',
  stronghold: 'Stronghold',
  anomaly: 'Anomaly',
  target: 'Target / Contract',
};

export function GalaxyAtlasView({
  planetName,
  planetGrid,
  planetRegion,
  onJumpToSystem,
  mapPins = [],
  onAddPin,
  onUpdatePin,
  onDeletePin,
}: GalaxyAtlasViewProps) {
  const [edition, setEdition] = useState<GalaxyMapEdition>('modern');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('lore');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showHighlight, setShowHighlight] = useState(true);
  const [showPins, setShowPins] = useState(true);
  const [selectedGrid, setSelectedGrid] = useState<string>(planetGrid);
  const [selectedCanon, setSelectedCanon] = useState<CanonWorldRef | null>(null);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [continuity, setContinuity] = useState<ContinuityFilter>('all');
  const [query, setQuery] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Hyperspace Route Planner state
  const [originGrid, setOriginGrid] = useState<string>(planetGrid);
  const [originLabel, setOriginLabel] = useState<string>(planetName);
  const [destGrid, setDestGrid] = useState<string>('O-7');
  const [destLabel, setDestLabel] = useState<string>('Concordia');
  const [destQuery, setDestQuery] = useState<string>('');
  const [hyperClass, setHyperClass] = useState<number>(1.5);
  const [routeMod, setRouteMod] = useState<'major' | 'standard' | 'uncharted'>('standard');
  const [rolledEvent, setRolledEvent] = useState<TravelEventTemplate | null>(null);

  // Custom Campaign Pin Form state
  const [editingPinId, setEditingPinId] = useState<string | null>(null);
  const [pinName, setPinName] = useState('');
  const [pinFaction, setPinFaction] = useState('Independent');
  const [pinBiome, setPinBiome] = useState('Frontier Outpost');
  const [pinStyle, setPinStyle] = useState<MapPinStyle>('base');
  const [pinNote, setPinNote] = useState('');
  const [pinNotice, setPinNotice] = useState('');

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const mapCfg = GALAXY_MAPS[edition];

  useEffect(() => {
    setSelectedGrid(planetGrid);
    setOriginGrid(planetGrid);
    setOriginLabel(planetName);
    setSelectedCanon(null);
  }, [planetGrid, planetName]);

  const clampPan = (nx: number, ny: number, z: number) => {
    const vp = viewportRef.current;
    if (!vp || z <= 1) return { x: 0, y: 0 };
    const maxX = (vp.clientWidth * (z - 1)) / 2;
    const maxY = (vp.clientHeight * (z - 1)) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  };

  const focusOnGrid = (coord: string, targetZoom = 2.6) => {
    const rect = gridToRectPercent(coord, edition);
    const vp = viewportRef.current;
    if (!rect || !vp) {
      setZoom(targetZoom);
      return;
    }
    const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, targetZoom));
    const dx = ((50 - rect.cx) / 100) * vp.clientWidth * z;
    const dy = ((50 - rect.cy) / 100) * vp.clientHeight * z;
    setZoom(z);
    setPan(clampPan(dx, dy, z));
  };

  const handleZoomStep = (delta: number) => {
    const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((zoom + delta).toFixed(2))));
    setZoom(next);
    setPan((prev) => clampPan(prev.x, prev.y, next));
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      moved: false,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      d.moved = true;
    }
    if (zoom > 1) {
      setPan(clampPan(d.originX + dx, d.originY + dy, zoom));
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    dragRef.current = null;
    setIsDragging(false);
    if (!d || d.moved) return;

    const vp = viewportRef.current;
    if (!vp) return;
    const bounds = vp.getBoundingClientRect();
    const localX = e.clientX - bounds.left - bounds.width / 2;
    const localY = e.clientY - bounds.top - bounds.height / 2;
    const imgX = (localX - pan.x) / zoom + bounds.width / 2;
    const imgY = (localY - pan.y) / zoom + bounds.height / 2;
    const xPct = (imgX / bounds.width) * 100;
    const yPct = (imgY / bounds.height) * 100;
    const coord = pointToGridCoord(xPct, yPct, edition);
    if (coord) {
      setSelectedGrid(coord);
      const pinMatch = mapPins.find((p) => p.grid === coord);
      setSelectedPinId(pinMatch?.id ?? null);
      const inSquare = findWorldsInGrid(coord, continuity);
      const picked = inSquare[0] ?? findWorldsInGrid(coord, 'all')[0] ?? null;
      setSelectedCanon(picked);
      if (inspectorTab === 'routes') {
        setDestGrid(coord);
        setDestLabel(pinMatch?.name ?? picked?.name ?? `Grid ${coord}`);
      }
    }
  };

  const planetRect = useMemo(() => gridToRectPercent(planetGrid, edition), [planetGrid, edition]);
  const selectedRect = useMemo(() => gridToRectPercent(selectedGrid, edition), [selectedGrid, edition]);
  const originRect = useMemo(() => gridToRectPercent(originGrid, edition), [originGrid, edition]);
  const destRect = useMemo(() => gridToRectPercent(destGrid, edition), [destGrid, edition]);

  const worldsInSelectedSquare = useMemo(
    () => findWorldsInGrid(selectedGrid, continuity),
    [selectedGrid, continuity]
  );

  const nearbyWorlds = useMemo(
    () => findNearbyCanonWorlds(selectedGrid, 8, continuity),
    [selectedGrid, continuity]
  );

  const filteredCanon = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return LORE_WORLDS.filter((w) => {
      if (!matchesContinuityFilter(w, continuity)) return false;
      return (
        w.name.toLowerCase().includes(q) ||
        w.grid.toLowerCase().includes(q) ||
        w.region.toLowerCase().includes(q) ||
        w.eraTag.toLowerCase().includes(q) ||
        w.biome.toLowerCase().includes(q) ||
        (w.route?.toLowerCase().includes(q) ?? false) ||
        w.summary.toLowerCase().includes(q)
      );
    }).slice(0, 14);
  }, [query, continuity]);

  const routeSearchResults = useMemo(() => {
    const q = destQuery.trim().toLowerCase();
    if (!q) return [];
    const pinMatches = mapPins
      .filter((p) => p.name.toLowerCase().includes(q) || p.grid.toLowerCase().includes(q))
      .map((p) => ({ name: p.name, grid: p.grid, tag: 'Vault Pin' }));
    const worldMatches = LORE_WORLDS.filter(
      (w) => w.name.toLowerCase().includes(q) || w.grid.toLowerCase().includes(q)
    )
      .slice(0, 10)
      .map((w) => ({ name: w.name, grid: w.grid, tag: w.continuity }));
    return [...pinMatches, ...worldMatches].slice(0, 12);
  }, [destQuery, mapPins]);

  const totalMatching = useMemo(
    () => LORE_WORLDS.filter((w) => matchesContinuityFilter(w, continuity)).length,
    [continuity]
  );

  const distanceFromHome = useMemo(() => {
    if (selectedGrid === planetGrid) return 0;
    return gridDistanceSquares(planetGrid, selectedGrid);
  }, [planetGrid, selectedGrid]);

  const routeMetrics = useMemo(() => {
    const dist = originGrid === destGrid ? 0 : gridDistanceSquares(originGrid, destGrid) ?? 0;
    const approxLy = Math.round(dist * 5000);
    const laneMult = routeMod === 'major' ? 0.65 : routeMod === 'uncharted' ? 1.85 : 1.0;
    const hoursRaw = Math.max(0.5, dist * 7.5 * hyperClass * laneMult);
    const durationLabel =
      dist === 0
        ? 'Same grid'
        : hoursRaw < 24
          ? `${Math.max(1, Math.round(hoursRaw))}h`
          : `${(hoursRaw / 24).toFixed(1)}d (${Math.round(hoursRaw)}h)`;
    const dcBase = routeMod === 'major' ? 10 : routeMod === 'uncharted' ? 15 : 12;
    const dc = dist === 0 ? 8 : Math.min(20, dcBase + Math.floor(dist / 3.5));
    const fuelCost = dist === 0 ? 0 : Math.round(dist * 95 * laneMult + 60);
    return { dist, approxLy, durationLabel, dc, fuelCost };
  }, [originGrid, destGrid, hyperClass, routeMod]);

  const routeArc = useMemo(() => {
    if (!originRect || !destRect || originGrid === destGrid) return null;
    const x1 = originRect.cx;
    const y1 = originRect.cy;
    const x2 = destRect.cx;
    const y2 = destRect.cy;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const bend = Math.min(10, len * 0.16);
    const cx = (x1 + x2) / 2 - (dy / len) * bend;
    const cy = (y1 + y2) / 2 + (dx / len) * bend;
    const midX = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
    const midY = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
    return { x1, y1, x2, y2, cx, cy, midX, midY };
  }, [originRect, destRect, originGrid, destGrid]);

  const selectedRegion = selectedCanon?.region ?? getRegionForGrid(selectedGrid);
  const activePin = mapPins.find((p) => p.id === selectedPinId) ?? null;

  const resetPinForm = () => {
    setEditingPinId(null);
    setPinName('');
    setPinFaction('Independent');
    setPinBiome('Frontier Outpost');
    setPinStyle('base');
    setPinNote('');
  };

  const handleStartEditPin = (pin: MapPin) => {
    setEditingPinId(pin.id);
    setSelectedGrid(pin.grid);
    setPinName(pin.name);
    setPinFaction(pin.faction);
    setPinBiome(pin.biome);
    setPinStyle(pin.markerStyle);
    setPinNote(pin.note);
  };

  const handlePinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = pinName.trim();
    if (!trimmed) return;
    if (editingPinId && onUpdatePin) {
      const ok = await onUpdatePin(editingPinId, {
        name: trimmed,
        grid: selectedGrid,
        region: getRegionForGrid(selectedGrid),
        faction: pinFaction,
        biome: pinBiome.trim() || 'Frontier Outpost',
        markerStyle: pinStyle,
        note: pinNote.trim(),
      });
      if (ok) {
        setPinNotice('Pin updated');
        resetPinForm();
      }
    } else if (onAddPin) {
      const ok = await onAddPin({
        name: trimmed,
        grid: selectedGrid,
        region: getRegionForGrid(selectedGrid),
        faction: pinFaction,
        biome: pinBiome.trim() || 'Frontier Outpost',
        markerStyle: pinStyle,
        note: pinNote.trim(),
      });
      if (ok) {
        setPinNotice('Saved to Vault');
        resetPinForm();
      }
    }
    window.setTimeout(() => setPinNotice(''), 2000);
  };

  const handleRollTravelEvent = () => {
    const picked = SPACE_TRAVEL_EVENTS[Math.floor(Math.random() * SPACE_TRAVEL_EVENTS.length)];
    setRolledEvent(picked);
  };

  return (
    <div className="flex flex-col">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 flex flex-col border-b lg:border-b-0 lg:border-r border-[#1E2532] bg-[#070A0F]">
          {/* Map Edition & Zoom Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2532] bg-[#0F131A] px-4 py-2.5">
            <div className="flex h-8 items-center gap-1 rounded-lg border border-[#283141] bg-[#0B0E13] p-0.5">
              {(['modern', 'swtor'] as const).map((ed) => (
                <button
                  key={ed}
                  type="button"
                  onClick={() => {
                    setEdition(ed);
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className={`h-full rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    edition === ed
                      ? 'bg-[#1F2735] text-[#F5F6F8]'
                      : 'text-[#8D97A6] hover:text-[#D6DCE5]'
                  }`}
                >
                  {GALAXY_MAPS[ed].shortLabel}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedGrid(planetGrid);
                  setSelectedCanon(null);
                  focusOnGrid(planetGrid, 2.7);
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#D99B38]/40 bg-[#D99B38]/10 px-2.5 text-xs font-medium text-[#F5D28E] transition-colors hover:bg-[#D99B38]/20 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Crosshair className="h-3.5 w-3.5" />
                <span>Focus {planetGrid}</span>
              </button>

              <div className="flex h-8 items-center rounded-md border border-[#283141] bg-[#131821]">
                <button
                  type="button"
                  onClick={() => handleZoomStep(-0.6)}
                  aria-label="Zoom out"
                  className="flex h-full w-8 items-center justify-center text-[#B3BCC9] hover:text-[#F5F6F8] cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[42px] text-center font-mono text-xs tabular-nums text-[#E5E8EE]">
                  {zoom.toFixed(1)}×
                </span>
                <button
                  type="button"
                  onClick={() => handleZoomStep(0.6)}
                  aria-label="Zoom in"
                  className="flex h-full w-8 items-center justify-center text-[#B3BCC9] hover:text-[#F5F6F8] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset map view"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#283141] bg-[#131821] text-[#B3BCC9] hover:text-[#F5F6F8] cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Square Pan/Zoom Canvas */}
          <div
            ref={viewportRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={handleReset}
            className={`relative mx-auto w-full max-w-[680px] aspect-square overflow-hidden bg-[#05070B] touch-none select-none ${
              zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-crosshair'
            }`}
          >
            <div
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: 'center center',
                transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative h-full w-full"
            >
              <img
                src={mapCfg.src}
                alt={mapCfg.label}
                draggable={false}
                className="h-full w-full object-contain pointer-events-none"
              />

              {/* Hyperspace Route Vector Overlay */}
              {inspectorTab === 'routes' && routeArc && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <path
                    d={`M ${routeArc.x1} ${routeArc.y1} Q ${routeArc.cx} ${routeArc.cy} ${routeArc.x2} ${routeArc.y2}`}
                    fill="none"
                    stroke="#0B0E13"
                    strokeWidth="0.9"
                    strokeOpacity="0.85"
                  />
                  <path
                    d={`M ${routeArc.x1} ${routeArc.y1} Q ${routeArc.cx} ${routeArc.cy} ${routeArc.x2} ${routeArc.y2}`}
                    fill="none"
                    stroke="#69B3A2"
                    strokeWidth="0.48"
                    strokeDasharray={routeMod === 'uncharted' ? '1.1 1' : routeMod === 'major' ? undefined : '2 1.1'}
                  />
                  <circle cx={routeArc.x1} cy={routeArc.y1} r="0.95" fill="#D99B38" stroke="#0B0E13" strokeWidth="0.35" />
                  <circle cx={routeArc.x2} cy={routeArc.y2} r="0.95" fill="#69B3A2" stroke="#0B0E13" strokeWidth="0.35" />
                </svg>
              )}

              {inspectorTab === 'routes' && routeArc && (
                <div
                  style={{ left: `${routeArc.midX}%`, top: `${routeArc.midY}%` }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded border border-[#69B3A2]/70 bg-[#0B0E13]/92 px-1.5 py-0.5 font-mono text-[9px] font-semibold tabular-nums text-[#A8E0D3]"
                >
                  {routeMetrics.durationLabel} · DC {routeMetrics.dc}
                </div>
              )}

              {/* Custom Campaign Pins */}
              {showPins &&
                mapPins.map((pin) => {
                  const pr = gridToRectPercent(pin.grid, edition);
                  if (!pr) return null;
                  const isSel = selectedPinId === pin.id;
                  const pinBorder =
                    pin.markerStyle === 'stronghold'
                      ? 'border-[#C95A4F] bg-[#C95A4F]/85'
                      : pin.markerStyle === 'anomaly'
                        ? 'border-[#9A84B5] bg-[#9A84B5]/85'
                        : pin.markerStyle === 'target'
                          ? 'border-[#D99B38] bg-[#D99B38]/90'
                          : 'border-[#69B3A2] bg-[#69B3A2]/90';
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      title={`${pin.name} (${pin.grid})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedGrid(pin.grid);
                        setSelectedPinId(pin.id);
                        setSelectedCanon(null);
                        if (inspectorTab === 'routes') {
                          setDestGrid(pin.grid);
                          setDestLabel(pin.name);
                        } else {
                          setInspectorTab('pins');
                        }
                      }}
                      style={{ left: `${pr.cx}%`, top: `${pr.cy}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 h-3 w-3 rotate-45 border transition-transform cursor-pointer ${pinBorder} ${
                        isSel ? 'scale-125 ring-2 ring-[#F5F6F8]' : 'hover:scale-125'
                      }`}
                    />
                  );
                })}

              {/* Highlighted Grid Square for Generated Planet */}
              {showHighlight && planetRect && (
                <div
                  style={{
                    left: `${planetRect.left}%`,
                    top: `${planetRect.top}%`,
                    width: `${planetRect.width}%`,
                    height: `${planetRect.height}%`,
                  }}
                  className="pointer-events-none absolute border-2 border-[#D99B38] bg-[#D99B38]/18 shadow-[0_0_0_1px_rgba(11,14,19,0.85)]"
                >
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#0B0E13]/92 px-1 py-0.5 font-mono text-[9px] font-semibold text-[#F5D28E] border border-[#D99B38]/60">
                    {planetGrid}
                  </span>
                </div>
              )}

              {/* Highlighted Grid Square for Clicked / Canon / Destination */}
              {showHighlight && selectedRect && selectedGrid !== planetGrid && (
                <div
                  style={{
                    left: `${selectedRect.left}%`,
                    top: `${selectedRect.top}%`,
                    width: `${selectedRect.width}%`,
                    height: `${selectedRect.height}%`,
                  }}
                  className="pointer-events-none absolute border-2 border-[#69B3A2] bg-[#69B3A2]/18 shadow-[0_0_0_1px_rgba(11,14,19,0.85)]"
                >
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#0B0E13]/92 px-1 py-0.5 font-mono text-[9px] font-semibold text-[#A8E0D3] border border-[#69B3A2]/60">
                    {activePin ? activePin.name : selectedCanon ? selectedCanon.name : selectedGrid}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Footer Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1E2532] bg-[#0F131A] px-4 py-2.5 text-xs text-[#8D97A6]">
            <span>{mapCfg.scaleNote} · Click square to inspect · Drag when zoomed</span>
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-[#B3BCC9]">
                <input
                  type="checkbox"
                  checked={showPins}
                  onChange={(e) => setShowPins(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#69B3A2]"
                />
                <span>Pins ({mapPins.length})</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-[#B3BCC9]">
                <input
                  type="checkbox"
                  checked={showHighlight}
                  onChange={(e) => setShowHighlight(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#D99B38]"
                />
                <span>Grid markers</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Reference / Route / Pins Inspector */}
        <div className="lg:col-span-4 flex flex-col gap-4 p-5 bg-[#11161F]">
          {/* Inspector Segmented Switcher */}
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#283141] bg-[#0B0E13] p-0.5">
            {(
              [
                { id: 'lore', label: 'Lore', icon: Search },
                { id: 'routes', label: 'Routes', icon: Route },
                { id: 'pins', label: `Pins (${mapPins.length})`, icon: MapPinIcon },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = inspectorTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setInspectorTab(t.id)}
                  className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active ? 'bg-[#1F2735] text-[#F5F6F8]' : 'text-[#8D97A6] hover:text-[#D6DCE5]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#D99B38]' : ''}`} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {inspectorTab === 'lore' && (
            <>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#9AA4B2]">Lore index</span>
                  <span className="font-mono text-[11px] tabular-nums text-[#7E899B]">
                    {totalMatching} worlds
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1 rounded-lg border border-[#283141] bg-[#0B0E13] p-0.5">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'canon', label: 'Canon' },
                      { id: 'legends', label: 'Legends' },
                      { id: 'swtor', label: 'SWTOR' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setContinuity(item.id)}
                      className={`h-7 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        continuity === item.id
                          ? 'bg-[#1F2735] text-[#F5F6F8]'
                          : 'text-[#8D97A6] hover:text-[#D6DCE5]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <label className="relative block">
                  <span className="sr-only">Search Star Wars worlds, eras, or grid squares</span>
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#707A8B]" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Concordia, Kalevala, Vaiken, R-16..."
                    className="h-9 w-full rounded-lg border border-[#283141] bg-[#0C1017] pl-8 pr-3 text-xs text-[#F1F3F5] placeholder:text-[#6E788A] focus:border-[#D99B38] focus:outline-none"
                  />
                </label>

                {filteredCanon.length > 0 && (
                  <div className="max-h-56 overflow-y-auto divide-y divide-[#1D2431] rounded-lg border border-[#283141] bg-[#0C1017]">
                    {filteredCanon.map((w) => (
                      <button
                        key={`${w.name}-${w.grid}`}
                        type="button"
                        onClick={() => {
                          setSelectedGrid(w.grid);
                          setSelectedCanon(w);
                          setSelectedPinId(null);
                          setQuery('');
                          focusOnGrid(w.grid, 2.8);
                        }}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-[#171D28] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-medium text-[#F1F3F5]">{w.name}</div>
                          <div className="truncate text-[10px] text-[#7E899B]">
                            {w.continuity} · {w.eraTag}
                          </div>
                        </div>
                        <span className="font-mono tabular-nums text-[#D99B38] shrink-0">{w.grid}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3 border-b border-[#1D2431] pb-4">
                <div>
                  <p className="text-xs font-medium text-[#D99B38]">
                    {selectedCanon
                      ? `${selectedCanon.continuity} · ${selectedCanon.eraTag} · ${selectedCanon.grid}`
                      : selectedGrid === planetGrid
                        ? `Current Generated World · Grid ${planetGrid}`
                        : `Grid Square ${selectedGrid}`}
                  </p>
                  <h4 className="mt-0.5 font-display text-xl font-semibold text-[#F5F6F8]">
                    {selectedCanon
                      ? selectedCanon.name
                      : selectedGrid === planetGrid
                        ? planetName
                        : selectedRegion}
                  </h4>
                  <p className="mt-1 text-xs text-[#8D97A6]">
                    {selectedCanon ? `${selectedCanon.region} · ${selectedCanon.biome}` : selectedRegion}
                  </p>
                </div>

                {worldsInSelectedSquare.length > 1 && (
                  <div className="space-y-1">
                    <div className="text-[11px] text-[#7E899B]">
                      {worldsInSelectedSquare.length} worlds indexed in {selectedGrid}:
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {worldsInSelectedSquare.map((w) => (
                        <button
                          key={w.name}
                          type="button"
                          onClick={() => setSelectedCanon(w)}
                          className={`h-6 rounded border px-2 text-[11px] transition-colors cursor-pointer ${
                            selectedCanon?.name === w.name
                              ? 'border-[#D99B38]/60 bg-[#D99B38]/15 text-[#F5D28E]'
                              : 'border-[#283141] bg-[#141A24] text-[#9AA4B2] hover:text-[#E5E8EE]'
                          }`}
                        >
                          {w.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <dl className="divide-y divide-[#1D2431] border-y border-[#1D2431] text-xs">
                  <div className="flex justify-between gap-3 py-2">
                    <dt className="text-[#8D97A6]">Distance from {planetName.split(' ')[0]}</dt>
                    <dd className="font-mono tabular-nums text-[#E5E8EE]">
                      {distanceFromHome === 0
                        ? '0 sq (Same)'
                        : distanceFromHome !== null
                          ? `${distanceFromHome.toFixed(1)} sq (~${Math.round(distanceFromHome * 5000).toLocaleString()} ly)`
                          : '—'}
                    </dd>
                  </div>
                  {selectedCanon?.route && (
                    <div className="flex justify-between gap-3 py-2">
                      <dt className="text-[#8D97A6]">Hyperlane</dt>
                      <dd className="text-right text-[#E5E8EE]">{selectedCanon.route}</dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-3 py-2">
                    <dt className="text-[#8D97A6]">Generated Region</dt>
                    <dd className="text-right text-[#E5E8EE]">{planetRegion}</dd>
                  </div>
                </dl>

                {selectedCanon && (
                  <div className="space-y-2.5">
                    <p className="text-sm leading-relaxed text-[#C5CCD6]">{selectedCanon.summary}</p>
                    <p className="text-xs leading-relaxed text-[#9AA4B2]">
                      <span className="font-semibold text-[#E5E8EE]">Hook: </span>
                      {selectedCanon.hook}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDestGrid(selectedCanon.grid);
                          setDestLabel(selectedCanon.name);
                          setInspectorTab('routes');
                        }}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#283141] bg-[#171C26] px-3 text-xs font-medium text-[#E5E8EE] hover:border-[#3D495F] whitespace-nowrap cursor-pointer"
                      >
                        <Route className="h-3.5 w-3.5 text-[#69B3A2]" />
                        <span>Plot Route</span>
                      </button>
                      {onJumpToSystem && (
                        <button
                          type="button"
                          onClick={() =>
                            onJumpToSystem({
                              name: selectedCanon.name,
                              region: selectedCanon.region,
                              biome: selectedCanon.biome,
                              grid: selectedCanon.grid,
                              isLore: true,
                              summary: selectedCanon.summary,
                              hook: selectedCanon.hook,
                              route: selectedCanon.route,
                              eraTag: selectedCanon.eraTag,
                              continuity: selectedCanon.continuity,
                            })
                          }
                          className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-[#D99B38] px-3 text-xs font-semibold text-[#0B0E13] hover:bg-[#E5AD4D] cursor-pointer"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          <span>Load Sheet</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h5 className="text-xs font-semibold text-[#9AA4B2]">Nearby indexed worlds</h5>
                <div className="max-h-56 overflow-y-auto divide-y divide-[#1D2431] rounded-lg border border-[#1E2532] bg-[#0D1118]">
                  {nearbyWorlds.map((w) => (
                    <button
                      key={`${w.name}-${w.grid}`}
                      type="button"
                      onClick={() => {
                        setSelectedGrid(w.grid);
                        setSelectedCanon(w);
                        setSelectedPinId(null);
                        focusOnGrid(w.grid, 2.7);
                      }}
                      className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors hover:bg-[#171C26] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-medium text-[#F1F3F5]">{w.name}</div>
                        <div className="truncate text-[10px] text-[#7E899B]">
                          {w.continuity} · {w.eraTag}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono text-xs tabular-nums text-[#D99B38]">{w.grid}</div>
                        <div className="font-mono text-[10px] tabular-nums text-[#7E899B]">
                          {w.distanceSq === 0 ? 'here' : `${w.distanceSq} sq`}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <h5 className="text-xs font-semibold text-[#9AA4B2]">Major trade routes</h5>
                <dl className="space-y-1.5 text-[11px] leading-snug text-[#8D97A6]">
                  {MAJOR_TRADE_ROUTES.map((r) => (
                    <div key={r.id} className="flex gap-2">
                      <span className="font-mono text-[#D99B38] shrink-0">{r.id}.</span>
                      <div>
                        <span className="font-medium text-[#D6DCE5]">{r.name}</span>
                        <span className="text-[#707A8B]"> — {r.span}</span>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
            </>
          )}

          {inspectorTab === 'routes' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-display text-lg font-semibold text-[#F5F6F8]">
                  Hyperspace Route Calculator
                </h4>
                <p className="mt-1 text-xs text-[#8D97A6]">
                  Click any map square to set destination, or search below.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="rounded-lg border border-[#1E2532] bg-[#0D1118] px-3 py-2 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-[#7E899B]">Origin</div>
                    <div className="font-medium text-[#F5D28E]">{originLabel}</div>
                  </div>
                  <span className="font-mono text-[#D99B38]">{originGrid}</span>
                </div>

                <div className="rounded-lg border border-[#1E2532] bg-[#0D1118] px-3 py-2 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-[#7E899B]">Destination</div>
                    <div className="font-medium text-[#A8E0D3]">{destLabel}</div>
                  </div>
                  <span className="font-mono text-[#69B3A2]">{destGrid}</span>
                </div>

                <label className="relative block">
                  <span className="sr-only">Search destination world or pin</span>
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#707A8B]" />
                  <input
                    type="text"
                    value={destQuery}
                    onChange={(e) => setDestQuery(e.target.value)}
                    placeholder="Change destination (Coruscant, Ryloth...)"
                    className="h-9 w-full rounded-lg border border-[#283141] bg-[#0C1017] pl-8 pr-3 text-xs text-[#F1F3F5] placeholder:text-[#6E788A] focus:border-[#69B3A2] focus:outline-none"
                  />
                </label>

                {routeSearchResults.length > 0 && (
                  <div className="max-h-40 overflow-y-auto divide-y divide-[#1D2431] rounded-lg border border-[#283141] bg-[#0C1017]">
                    {routeSearchResults.map((item) => (
                      <button
                        key={`${item.tag}-${item.name}-${item.grid}`}
                        type="button"
                        onClick={() => {
                          setDestGrid(item.grid);
                          setDestLabel(item.name);
                          setSelectedGrid(item.grid);
                          setDestQuery('');
                        }}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-[#171D28] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-medium text-[#F1F3F5]">{item.name}</div>
                          <div className="text-[10px] text-[#7E899B]">{item.tag}</div>
                        </div>
                        <span className="font-mono text-[#69B3A2] shrink-0">{item.grid}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <label className="flex flex-col gap-1 text-xs text-[#9AA4B2]">
                  <span>Hyperdrive Class</span>
                  <select
                    value={hyperClass}
                    onChange={(e) => setHyperClass(Number(e.target.value))}
                    className="h-9 rounded-lg border border-[#283141] bg-[#0C1017] px-3 text-xs text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                  >
                    {HYPERDRIVE_CLASSES.map((hc) => (
                      <option key={hc.value} value={hc.value}>{hc.label}</option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-xs text-[#9AA4B2]">
                  <span>Route Condition</span>
                  <select
                    value={routeMod}
                    onChange={(e) => setRouteMod(e.target.value as 'major' | 'standard' | 'uncharted')}
                    className="h-9 rounded-lg border border-[#283141] bg-[#0C1017] px-3 text-xs text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                  >
                    <option value="major">Major Hyperlane (Fast · DC 10 base)</option>
                    <option value="standard">Secondary Spur (Standard · DC 12 base)</option>
                    <option value="uncharted">Uncharted / Nebula (Slow · DC 15 base)</option>
                  </select>
                </label>
              </div>

              <dl className="divide-y divide-[#1D2431] border-y border-[#1D2431] text-xs">
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#8D97A6]">Distance</dt>
                  <dd className="font-mono tabular-nums text-[#E5E8EE]">
                    {routeMetrics.dist.toFixed(1)} sq (~{routeMetrics.approxLy.toLocaleString()} ly)
                  </dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#8D97A6]">Estimated Transit</dt>
                  <dd className="font-mono tabular-nums text-[#A8E0D3]">{routeMetrics.durationLabel}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#8D97A6]">Astrogation Check</dt>
                  <dd className="font-mono tabular-nums text-[#D99B38]">DC {routeMetrics.dc}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#8D97A6]">Estimated Fuel Cost</dt>
                  <dd className="font-mono tabular-nums text-[#E5E8EE]">
                    {routeMetrics.fuelCost.toLocaleString()} cr
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={handleRollTravelEvent}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#D99B38] px-4 text-xs font-semibold text-[#0B0E13] hover:bg-[#E5AD4D] cursor-pointer"
              >
                <Route className="h-3.5 w-3.5" />
                <span>Roll Mid-Jump Travel Event</span>
              </button>

              {rolledEvent && (
                <div className="rounded-lg border border-[#283141] bg-[#0C1017] p-3.5 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-[#F5F6F8]">{rolledEvent.title}</div>
                    <span className="font-mono text-[10px] text-[#D99B38] shrink-0">
                      {rolledEvent.tone}
                    </span>
                  </div>
                  <p className="leading-relaxed text-[#C0C8D4]">{rolledEvent.readAloud}</p>
                  <div className="border-t border-[#1D2431] pt-2 space-y-1 text-[11px] text-[#9AA4B2]">
                    {rolledEvent.checks.slice(0, 2).map((c) => (
                      <div key={c.roleOrSkill}>
                        <span className="font-medium text-[#E5E8EE]">{c.roleOrSkill}</span>{' '}
                        <span className="font-mono text-[#D99B38]">({c.dc})</span>: {c.detail}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {inspectorTab === 'pins' && (
            <div className="space-y-4">
              <form onSubmit={handlePinSubmit} className="space-y-2.5 border-b border-[#1D2431] pb-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-base font-semibold text-[#F5F6F8]">
                    {editingPinId ? 'Edit Campaign Pin' : `Pin Grid ${selectedGrid}`}
                  </h4>
                  {editingPinId && (
                    <button
                      type="button"
                      onClick={resetPinForm}
                      className="text-[11px] text-[#9AA4B2] hover:text-[#F5F6F8] cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  required
                  value={pinName}
                  onChange={(e) => setPinName(e.target.value)}
                  placeholder="Pin name (e.g., Outpost Aurek, Safe House)"
                  className="h-9 w-full rounded-lg border border-[#283141] bg-[#0C1017] px-3 text-xs text-[#F1F3F5] placeholder:text-[#6E788A] focus:border-[#69B3A2] focus:outline-none"
                />

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={pinStyle}
                    onChange={(e) => setPinStyle(e.target.value as MapPinStyle)}
                    className="h-8 rounded-lg border border-[#283141] bg-[#0C1017] px-2 text-xs text-[#F1F3F5] focus:border-[#69B3A2] focus:outline-none"
                  >
                    {Object.entries(PIN_STYLE_LABELS).map(([k, lbl]) => (
                      <option key={k} value={k}>{lbl}</option>
                    ))}
                  </select>
                  <select
                    value={pinFaction}
                    onChange={(e) => setPinFaction(e.target.value)}
                    className="h-8 rounded-lg border border-[#283141] bg-[#0C1017] px-2 text-xs text-[#F1F3F5] focus:border-[#69B3A2] focus:outline-none"
                  >
                    {UNIFIED_FACTIONS.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>

                <input
                  type="text"
                  value={pinBiome}
                  onChange={(e) => setPinBiome(e.target.value)}
                  placeholder="Environment / biome note"
                  className="h-8 w-full rounded-lg border border-[#283141] bg-[#0C1017] px-3 text-xs text-[#F1F3F5] placeholder:text-[#6E788A] focus:border-[#69B3A2] focus:outline-none"
                />

                <textarea
                  rows={2}
                  value={pinNote}
                  onChange={(e) => setPinNote(e.target.value)}
                  placeholder="Campaign notes, contacts, traps, caches..."
                  className="w-full rounded-lg border border-[#283141] bg-[#0C1017] px-3 py-2 text-xs text-[#F1F3F5] placeholder:text-[#6E788A] focus:border-[#69B3A2] focus:outline-none"
                />

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#69B3A2]">{pinNotice}</span>
                  <button
                    type="submit"
                    disabled={!onAddPin && !editingPinId}
                    className="inline-flex h-8 items-center rounded-lg bg-[#69B3A2] px-3.5 text-xs font-semibold text-[#0B0E13] hover:bg-[#7CC4B3] disabled:opacity-50 cursor-pointer"
                  >
                    {editingPinId ? 'Update Pin' : `Save Pin (${selectedGrid})`}
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                <h5 className="text-xs font-semibold text-[#9AA4B2]">Saved Vault Pins</h5>
                {mapPins.length === 0 ? (
                  <p className="text-xs text-[#7E899B] leading-relaxed">
                    No custom pins yet. Click any square on the map and save a base, stronghold, anomaly, or contract target to the Vault.
                  </p>
                ) : (
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#1D2431] rounded-lg border border-[#1E2532] bg-[#0D1118]">
                    {mapPins.map((pin) => (
                      <div key={pin.id} className="p-3 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedGrid(pin.grid);
                              setSelectedPinId(pin.id);
                              focusOnGrid(pin.grid, 2.7);
                            }}
                            className="text-left min-w-0 cursor-pointer"
                          >
                            <div className="truncate text-xs font-semibold text-[#F1F3F5]">
                              {pin.name}
                            </div>
                            <div className="text-[10px] text-[#7E899B]">
                              {PIN_STYLE_LABELS[pin.markerStyle]} · {pin.faction}
                            </div>
                          </button>
                          <span className="font-mono text-xs tabular-nums text-[#69B3A2] shrink-0">
                            {pin.grid}
                          </span>
                        </div>
                        {pin.note && (
                          <p className="text-[11px] leading-snug text-[#B8C1CF]">{pin.note}</p>
                        )}
                        <div className="flex items-center gap-2 pt-0.5">
                          {onJumpToSystem && (
                            <button
                              type="button"
                              onClick={() =>
                                onJumpToSystem({
                                  name: pin.name,
                                  region: pin.region,
                                  biome: pin.biome,
                                  faction: pin.faction,
                                  grid: pin.grid,
                                  isCustomPin: true,
                                  summary: pin.note || undefined,
                                })
                              }
                              className="text-[11px] font-medium text-[#D99B38] hover:underline cursor-pointer"
                            >
                              Load Sheet
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleStartEditPin(pin)}
                            className="text-[11px] text-[#9AA4B2] hover:text-[#F1F3F5] cursor-pointer"
                          >
                            Edit
                          </button>
                          {onDeletePin && (
                            <button
                              type="button"
                              onClick={() => onDeletePin(pin.id)}
                              aria-label={`Delete pin ${pin.name}`}
                              className="ml-auto inline-flex items-center text-[#8D97A6] hover:text-[#FCA5A5] cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
