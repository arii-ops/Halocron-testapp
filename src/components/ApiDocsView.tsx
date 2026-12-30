import { useEffect, useState } from 'react';
import { Check, Copy, Play, Terminal } from 'lucide-react';

interface ApiV1Health {
  status: string;
  version: string;
  authEnabled: boolean;
  corsConfigured: boolean;
  counts: {
    loreWorlds: number;
    referenceEntries: number;
    vaultEntries: number;
    mapPins: number;
    generators: number;
  };
  uptimeSeconds: number;
}

interface PresetRequest {
  label: string;
  method: 'GET';
  path: string;
  description: string;
}

const PRESET_REQUESTS: PresetRequest[] = [
  {
    label: 'Concordia + neighbors',
    method: 'GET',
    path: '/api/v1/worlds/concordia?includeNeighbors=true',
    description: 'Lore world details with nearby Mandalorian sector systems.',
  },
  {
    label: 'Search SWTOR worlds',
    method: 'GET',
    path: '/api/v1/worlds?continuity=swtor&limit=10',
    description: 'Filter indexed galaxy worlds by SWTOR / Old Republic continuity.',
  },
  {
    label: 'Custom map pins',
    method: 'GET',
    path: '/api/v1/pins',
    description: 'All campaign pins saved to your Vault.',
  },
  {
    label: 'Saved Vault NPCs',
    method: 'GET',
    path: '/api/v1/vault?category=npc&limit=10',
    description: 'Read saved Vault entries filtered by category.',
  },
  {
    label: 'Roll Clan Vizsla Mando',
    method: 'GET',
    path: '/api/v1/generate/mandalorian?mandoClan=Clan%20Vizsla&mandoFocus=loadout',
    description: 'Server-side generator returning a Death Watch / Shadow Collective loadout.',
  },
  {
    label: 'Roll Stormtrooper',
    method: 'GET',
    path: '/api/v1/generate/npc?preset=stormtrooper',
    description: 'On-demand Stormtrooper stat block ready for Wiki.js.',
  },
  {
    label: 'Roll Planet',
    method: 'GET',
    path: '/api/v1/generate/planet?region=Outer%20Rim%20Territories',
    description: 'Procedural planet guarded against duplicating known lore names.',
  },
  {
    label: 'Reference: Force powers',
    method: 'GET',
    path: '/api/v1/reference?category=force&limit=8',
    description: 'Search the offline SW5E compendium.',
  },
];

const ENDPOINT_GROUPS: {
  group: string;
  rows: { method: string; path: string; notes: string }[];
}[] = [
  {
    group: 'Galaxy Lore & Pins',
    rows: [
      { method: 'GET', path: '/api/v1/worlds', notes: 'Filter by q, region, grid, continuity (all/canon/legends/swtor), era, limit, format' },
      { method: 'GET', path: '/api/v1/worlds/:slug', notes: 'Single world by name or slug; add includeNeighbors=true & neighbors=7' },
      { method: 'GET', path: '/api/v1/pins', notes: 'List Vault map pins; filter by q, grid, markerStyle, format' },
      { method: 'POST', path: '/api/v1/pins', notes: 'Create a custom campaign pin (requires name and grid like O-7)' },
      { method: 'PATCH', path: '/api/v1/pins/:id', notes: 'Update pin name, faction, biome, markerStyle, or note' },
      { method: 'DELETE', path: '/api/v1/pins/:id', notes: 'Remove a custom pin' },
    ],
  },
  {
    group: 'Saved Vault',
    rows: [
      { method: 'GET', path: '/api/v1/vault', notes: 'List entries; filter by category, pinned, q, limit, format' },
      { method: 'GET', path: '/api/v1/vault/:id', notes: 'Fetch one saved entry in JSON or Wiki.js-ready Markdown' },
      { method: 'POST', path: '/api/v1/vault', notes: 'Save a new entry into the Vault' },
      { method: 'PATCH', path: '/api/v1/vault/:id', notes: 'Update title, notes, or pinned state' },
      { method: 'DELETE', path: '/api/v1/vault/:id', notes: 'Delete a saved Vault entry' },
    ],
  },
  {
    group: 'Server-Side Generators',
    rows: [
      { method: 'GET', path: '/api/v1/generators', notes: 'List all 10 categories, NPC presets, factions, clans, regions, biomes' },
      { method: 'GET', path: '/api/v1/generate/:category', notes: 'Roll via query params; add format=markdown or save=true to store in Vault' },
      { method: 'POST', path: '/api/v1/generate/:category', notes: 'Roll via JSON body options; supports save=true and format=markdown' },
    ],
  },
  {
    group: 'SW5E Reference Compendium',
    rows: [
      { method: 'GET', path: '/api/v1/reference', notes: 'Search species, classes, force, tech, equipment, enhanced, starships, creatures, downtime, rules' },
      { method: 'GET', path: '/api/v1/reference/:id', notes: 'Fetch a single entry by ID or slug in JSON or Markdown' },
    ],
  },
  {
    group: 'System & Discovery',
    rows: [
      { method: 'GET', path: '/api/v1/health', notes: 'Unauthenticated status, counts, and auth mode check' },
      { method: 'GET', path: '/api/v1/openapi.json', notes: 'OpenAPI 3.1.0 schema for Postman, scripts, or automation tools' },
    ],
  },
];

type SnippetTab = 'curl' | 'fetch' | 'wikijs';

export function ApiDocsView() {
  const [health, setHealth] = useState<ApiV1Health | null>(null);
  const [requestPath, setRequestPath] = useState<string>('/api/v1/worlds/concordia?includeNeighbors=true');
  const [format, setFormat] = useState<'json' | 'markdown'>('markdown');
  const [responseText, setResponseText] = useState<string>('');
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [snippetTab, setSnippetTab] = useState<SnippetTab>('curl');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  useEffect(() => {
    let active = true;
    fetch('/api/v1/health')
      .then((res) => (res.ok ? (res.json() as Promise<ApiV1Health>) : null))
      .then((data) => {
        if (active && data) setHealth(data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const buildRequestUrl = (rawPath: string, fmt: 'json' | 'markdown') => {
    const cleanPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
    const [base, existingQuery] = cleanPath.split('?');
    const params = new URLSearchParams(existingQuery ?? '');
    if (fmt === 'markdown') {
      params.set('format', 'markdown');
    } else {
      params.delete('format');
    }
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  };

  const fullExampleUrl = `${origin}${buildRequestUrl(requestPath, format)}`;

  const handleRun = async (overridePath?: string, overrideFormat?: 'json' | 'markdown') => {
    const targetPath = overridePath ?? requestPath;
    const targetFormat = overrideFormat ?? format;
    const url = buildRequestUrl(targetPath, targetFormat);
    setIsLoading(true);
    try {
      const res = await fetch(url, {
        headers: {
          Accept: targetFormat === 'markdown' ? 'text/markdown' : 'application/json',
        },
      });
      setResponseStatus(res.status);
      const raw = await res.text();
      if (targetFormat === 'json') {
        try {
          setResponseText(JSON.stringify(JSON.parse(raw), null, 2));
        } catch {
          setResponseText(raw);
        }
      } else {
        setResponseText(raw);
      }
    } catch {
      setResponseStatus(null);
      setResponseText('Request failed. Check that the Holocron Foundry server is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard API may be blocked inside restricted frames
    }
  };

  const authHeaderLine = health?.authEnabled
    ? ' \\\n  -H "Authorization: Bearer YOUR_HOLOCRON_API_KEY"'
    : '';

  const snippetMap: Record<SnippetTab, { label: string; code: string }> = {
    curl: {
      label: 'curl',
      code:
        `# Fetch Wiki.js-ready Markdown or JSON directly\n` +
        `curl -sS "${fullExampleUrl}"${authHeaderLine}`,
    },
    fetch: {
      label: 'JavaScript fetch',
      code:
        `const res = await fetch("${fullExampleUrl}", {\n` +
        `  headers: {\n` +
        `    Accept: "${format === 'markdown' ? 'text/markdown' : 'application/json'}"` +
        `${health?.authEnabled ? ',\n    Authorization: "Bearer YOUR_HOLOCRON_API_KEY"' : ''}\n` +
        `  }\n` +
        `});\n` +
        `const data = await res.${format === 'markdown' ? 'text()' : 'json()'};\n` +
        `console.log(data);`,
    },
    wikijs: {
      label: 'Wiki.js helper',
      code:
        `# Pull a world or generated NPC as Markdown and paste or sync into Wiki.js:\n` +
        `curl -sS "${origin}/api/v1/worlds/concordia?includeNeighbors=true&format=markdown"${authHeaderLine} > concordia.md\n\n` +
        `# Roll and save a Mandalorian loadout straight to the Vault + output Markdown:\n` +
        `curl -sS "${origin}/api/v1/generate/mandalorian?mandoClan=Clan%20Ordo&save=true&format=markdown"${authHeaderLine}`,
    },
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1E2532] pb-5">
        <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#F5F6F8]">
          API & Integrations
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#9AA4B2]">
          Query galaxy lore worlds, custom campaign pins, saved Vault entries, SW5E reference data, and server-side generators from Wiki.js, scripts, or companion apps in JSON or Markdown.
        </p>
      </div>

      {/* Live API Status Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#1E2532] rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden">
        <div className="px-5 py-4">
          <div className="text-xs text-[#8D97A6]">API Base</div>
          <div className="mt-1 font-mono text-sm font-semibold text-[#F1F3F5]">/api/v1</div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs text-[#8D97A6]">Access Mode</div>
          <div className="mt-1 font-mono text-sm font-semibold text-[#F1F3F5]">
            {health ? (health.authEnabled ? 'API Key Required' : 'Open (Local / Tailnet)') : 'Checking...'}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs text-[#8D97A6]">Lore & Reference</div>
          <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#D99B38]">
            {health ? `${health.counts.loreWorlds} / ${health.counts.referenceEntries}` : '—'}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs text-[#8D97A6]">Formats</div>
          <div className="mt-1 font-mono text-sm font-semibold text-[#69B3A2]">JSON · Markdown</div>
        </div>
      </div>

      {/* Interactive Request Tester */}
      <section className="rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[#1E2532] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F5F6F8]">
              Try Endpoint Live
            </h2>
            <p className="mt-0.5 text-xs text-[#8D97A6]">
              Pick a preset or enter any <span className="font-mono text-[#D6DCE5]">/api/v1/...</span> path to preview JSON or Wiki.js-ready Markdown.
            </p>
          </div>
          <div className="flex h-8 items-center gap-0.5 rounded-lg border border-[#283141] bg-[#0B0E13] p-0.5 shrink-0">
            {(['markdown', 'json'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormat(fmt)}
                className={`h-full rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  format === fmt
                    ? 'bg-[#1F2735] text-[#F5F6F8]'
                    : 'text-[#8D97A6] hover:text-[#D6DCE5]'
                }`}
              >
                {fmt === 'markdown' ? 'Markdown' : 'JSON'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex flex-wrap gap-2">
            {PRESET_REQUESTS.map((preset) => (
              <button
                key={preset.path}
                type="button"
                onClick={() => {
                  setRequestPath(preset.path);
                  void handleRun(preset.path, format);
                }}
                title={preset.description}
                className={`h-8 rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  requestPath === preset.path
                    ? 'border-[#D99B38]/60 bg-[#D99B38]/12 text-[#F5D28E]'
                    : 'border-[#283141] bg-[#0E1218] text-[#B8C1CF] hover:border-[#3D495F] hover:text-[#F5F6F8]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex flex-1 items-center rounded-lg border border-[#283141] bg-[#0C1017] overflow-hidden focus-within:border-[#D99B38]">
              <span className="border-r border-[#1E2532] bg-[#131821] px-3 py-2 font-mono text-xs font-semibold text-[#69B3A2]">
                GET
              </span>
              <input
                type="text"
                value={requestPath}
                onChange={(e) => setRequestPath(e.target.value)}
                aria-label="API v1 request path"
                className="h-10 flex-1 bg-transparent px-3 font-mono text-xs text-[#F1F3F5] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => void handleRun()}
              disabled={isLoading}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#D99B38] px-4 text-xs font-semibold text-[#0B0E13] transition-colors hover:bg-[#E5AD4D] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{isLoading ? 'Running...' : 'Send Request'}</span>
            </button>
          </div>

          {responseText && (
            <div className="rounded-lg border border-[#232B38] bg-[#0A0D12] overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#1E2532] bg-[#0F131A] px-4 py-2 text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-mono tabular-nums text-[#D99B38]">
                    {responseStatus !== null ? `HTTP ${responseStatus}` : 'Error'}
                  </span>
                  <span className="text-[#8D97A6]">
                    {format === 'markdown' ? 'text/markdown' : 'application/json'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void copyText('response', responseText)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#B8C1CF] hover:text-[#F5F6F8] cursor-pointer"
                >
                  {copiedKey === 'response' ? <Check className="h-3.5 w-3.5 text-[#D99B38]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedKey === 'response' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="max-h-96 overflow-auto p-4 font-mono text-xs leading-relaxed text-[#D6DCE5] whitespace-pre-wrap">
                {responseText}
              </pre>
            </div>
          )}
        </div>
      </section>

      {/* Integration Snippets */}
      <section className="rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[#1E2532] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[#D99B38]" />
            <h2 className="font-display text-base font-semibold text-[#F5F6F8]">
              Copyable Integration Snippets
            </h2>
          </div>
          <div className="flex h-8 items-center gap-0.5 rounded-lg border border-[#283141] bg-[#0B0E13] p-0.5 shrink-0">
            {(['curl', 'fetch', 'wikijs'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSnippetTab(tab)}
                className={`h-full rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  snippetTab === tab
                    ? 'bg-[#1F2735] text-[#F5F6F8]'
                    : 'text-[#8D97A6] hover:text-[#D6DCE5]'
                }`}
              >
                {snippetMap[tab].label}
              </button>
            ))}
          </div>
        </div>
        <div className="p-6 space-y-3">
          <div className="relative rounded-lg border border-[#232B38] bg-[#0A0D12]">
            <button
              type="button"
              onClick={() => void copyText('snippet', snippetMap[snippetTab].code)}
              className="absolute right-3 top-3 inline-flex h-7 items-center gap-1.5 rounded-md border border-[#283141] bg-[#131821] px-2.5 text-[11px] font-medium text-[#E5E8EE] hover:border-[#3D495F] cursor-pointer"
            >
              {copiedKey === 'snippet' ? <Check className="h-3 w-3 text-[#D99B38]" /> : <Copy className="h-3 w-3" />}
              <span>{copiedKey === 'snippet' ? 'Copied' : 'Copy'}</span>
            </button>
            <pre className="overflow-x-auto p-4 pr-20 font-mono text-xs leading-relaxed text-[#D6DCE5]">
              {snippetMap[snippetTab].code}
            </pre>
          </div>
          <p className="text-xs leading-relaxed text-[#8D97A6]">
            Optional security: set <span className="font-mono text-[#D6DCE5]">HOLOCRON_API_KEY</span> in Docker Compose or <span className="font-mono text-[#D6DCE5]">.env</span> to require <span className="font-mono text-[#D6DCE5]">Authorization: Bearer &lt;key&gt;</span> or <span className="font-mono text-[#D6DCE5]">X-API-Key</span> on all <span className="font-mono text-[#D6DCE5]">/api/v1/*</span> requests except <span className="font-mono text-[#D6DCE5]">/health</span>. Set <span className="font-mono text-[#D6DCE5]">CORS_ORIGINS</span> to your Wiki.js URL if calling directly from the browser.
          </p>
        </div>
      </section>

      {/* Endpoint Catalog */}
      <section className="space-y-4">
        {ENDPOINT_GROUPS.map((section) => (
          <div
            key={section.group}
            className="rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden"
          >
            <div className="border-b border-[#1E2532] px-6 py-3.5">
              <h3 className="font-display text-sm font-semibold text-[#F5F6F8]">
                {section.group}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <tbody className="divide-y divide-[#1A202B]">
                  {section.rows.map((row) => (
                    <tr key={`${row.method}-${row.path}`} className="hover:bg-[#171C26]/50">
                      <td className="w-20 px-6 py-3 font-mono font-semibold text-[#69B3A2]">
                        {row.method}
                      </td>
                      <td className="w-64 px-4 py-3 font-mono text-[#F5D28E] whitespace-nowrap">
                        {row.path}
                      </td>
                      <td className="px-6 py-3 text-[#B8C1CF]">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
