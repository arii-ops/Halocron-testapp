import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Crosshair, Maximize2, Minus, Navigation, Plus, Search } from 'lucide-react';
import {
  CANON_WORLDS,
  findNearbyCanonWorlds,
  GALAXY_MAPS,
  getRegionForGrid,
  gridDistanceSquares,
  gridToRectPercent,
  MAJOR_TRADE_ROUTES,
  pointToGridCoord,
  type CanonWorldRef,
  type GalaxyMapEdition,
} from '../lib/sw5e/galaxyAtlasData';
import type { PlanetJumpOverride } from '../lib/generators';

interface GalaxyAtlasViewProps {
  planetName: string;
  planetGrid: string;
  planetRegion: string;
  onJumpToSystem?: (override: PlanetJumpOverride) => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 4.2;

export function GalaxyAtlasView({
  planetName,
  planetGrid,
  planetRegion,
  onJumpToSystem,
}: GalaxyAtlasViewProps) {
  const [edition, setEdition] = useState<GalaxyMapEdition>('modern');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showHighlight, setShowHighlight] = useState(true);
  const [selectedGrid, setSelectedGrid] = useState<string>(planetGrid);
  const [selectedCanon, setSelectedCanon] = useState<CanonWorldRef | null>(null);
  const [query, setQuery] = useState('');
  const [isDragging, setIsDragging] = useState(false);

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
    setSelectedCanon(null);
  }, [planetGrid]);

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

    // Click inside viewport -> resolve exact grid coordinate on map image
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
      const exactWorld = CANON_WORLDS.find((w) => w.grid === coord) ?? null;
      setSelectedCanon(exactWorld);
    }
  };

  const planetRect = useMemo(
    () => gridToRectPercent(planetGrid, edition),
    [planetGrid, edition]
  );
  const selectedRect = useMemo(
    () => gridToRectPercent(selectedGrid, edition),
    [selectedGrid, edition]
  );

  const nearbyWorlds = useMemo(
    () => findNearbyCanonWorlds(selectedGrid, 6),
    [selectedGrid]
  );

  const filteredCanon = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return CANON_WORLDS.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.grid.toLowerCase().includes(q) ||
        w.region.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query]);

  const distanceFromHome = useMemo(() => {
    if (selectedGrid === planetGrid) return 0;
    return gridDistanceSquares(planetGrid, selectedGrid);
  }, [planetGrid, selectedGrid]);

  const selectedRegion = selectedCanon?.region ?? getRegionForGrid(selectedGrid);

  return (
    <div className="flex flex-col">
      {/* Main Split: Zoomable Map + Right Reference Inspector */}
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

              {/* Highlighted Grid Square for Clicked / Canon Lookup */}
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
                    {selectedCanon ? selectedCanon.name : selectedGrid}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Footer Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1E2532] bg-[#0F131A] px-4 py-2.5 text-xs text-[#8D97A6]">
            <span>
              {mapCfg.scaleNote} · Click any square to inspect · Drag when zoomed
            </span>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-[#B3BCC9]">
              <input
                type="checkbox"
                checked={showHighlight}
                onChange={(e) => setShowHighlight(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#D99B38]"
              />
              <span>Highlight markers</span>
            </label>
          </div>
        </div>

        {/* Right Reference Inspector */}
        <div className="lg:col-span-4 flex flex-col gap-5 p-5 bg-[#11161F]">
          {/* Search Canon Worlds */}
          <div className="space-y-2">
            <label className="relative block">
              <span className="sr-only">Search canon Star Wars worlds</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#707A8B]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find world or grid (Tatooine, L-9)..."
                className="h-9 w-full rounded-lg border border-[#283141] bg-[#0C1017] pl-8 pr-3 text-xs text-[#F1F3F5] placeholder:text-[#6E788A] focus:border-[#D99B38] focus:outline-none"
              />
            </label>

            {filteredCanon.length > 0 && (
              <div className="divide-y divide-[#1D2431] rounded-lg border border-[#283141] bg-[#0C1017]">
                {filteredCanon.map((w) => (
                  <button
                    key={w.name}
                    type="button"
                    onClick={() => {
                      setSelectedGrid(w.grid);
                      setSelectedCanon(w);
                      setQuery('');
                      focusOnGrid(w.grid, 2.8);
                    }}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-[#171D28] cursor-pointer"
                  >
                    <span className="font-medium text-[#F1F3F5]">{w.name}</span>
                    <span className="font-mono tabular-nums text-[#D99B38]">{w.grid}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Active Grid Square / Canon World Details */}
          <div className="space-y-3 border-b border-[#1D2431] pb-4">
            <div>
              <p className="text-xs font-medium text-[#D99B38]">
                {selectedCanon
                  ? `${selectedCanon.eraTag} · Grid ${selectedCanon.grid}`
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

            <dl className="divide-y divide-[#1D2431] border-y border-[#1D2431] text-xs">
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#8D97A6]">Distance from {planetName.split(' ')[0]}</dt>
                <dd className="font-mono tabular-nums text-[#E5E8EE]">
                  {distanceFromHome === 0
                    ? '0 sq (Same Square)'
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
                {onJumpToSystem && (
                  <button
                    type="button"
                    onClick={() =>
                      onJumpToSystem({
                        name: selectedCanon.name,
                        region: selectedCanon.region === 'Deep Core' ? 'Core Worlds' : selectedCanon.region,
                        biome: selectedCanon.biome,
                        grid: selectedCanon.grid,
                      })
                    }
                    className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#D99B38] px-4 text-xs font-semibold text-[#0B0E13] transition-colors hover:bg-[#E5AD4D] cursor-pointer"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Load {selectedCanon.name} Sheet</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Nearby Canon Worlds */}
          <div className="space-y-2">
            <h5 className="text-xs font-semibold text-[#9AA4B2]">
              Nearby canon reference worlds
            </h5>
            <div className="divide-y divide-[#1D2431] rounded-lg border border-[#1E2532] bg-[#0D1118]">
              {nearbyWorlds.map((w) => (
                <button
                  key={w.name}
                  type="button"
                  onClick={() => {
                    setSelectedGrid(w.grid);
                    setSelectedCanon(w);
                    focusOnGrid(w.grid, 2.7);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors hover:bg-[#171C26] cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium text-[#F1F3F5]">{w.name}</div>
                    <div className="truncate text-[11px] text-[#7E899B]">{w.region}</div>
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

          {/* Quick Trade Routes Reference */}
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
        </div>
      </div>
    </div>
  );
}
