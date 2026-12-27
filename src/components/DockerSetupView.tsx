import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import type { HealthInfo } from '../types';
import { COMPOSE_TEXT, DOCKERFILE_TEXT, DOCKERIGNORE_TEXT } from '../lib/dockerTemplates';

interface DockerSetupViewProps {
  health: HealthInfo | null;
}

type FileTab = 'compose' | 'dockerfile' | 'dockerignore';

export function DockerSetupView({ health }: DockerSetupViewProps) {
  const [tab, setTab] = useState<FileTab>('compose');
  const [tailscaleHost, setTailscaleHost] = useState('');
  const [bindOnlyTailscale, setBindOnlyTailscale] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const trimmedHost = tailscaleHost.trim();
  const composeContent =
    bindOnlyTailscale && trimmedHost
      ? COMPOSE_TEXT.replace('- "3000:3000"', `- "${trimmedHost}:3000:3000"`)
      : COMPOSE_TEXT;

  const activeText =
    tab === 'compose' ? composeContent : tab === 'dockerfile' ? DOCKERFILE_TEXT : DOCKERIGNORE_TEXT;

  const activeFilename =
    tab === 'compose' ? 'docker-compose.yml' : tab === 'dockerfile' ? 'Dockerfile' : '.dockerignore';

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tailnetUrl = trimmedHost ? `http://${trimmedHost}:3000` : 'http://<tailscale-ip-or-hostname>:3000';

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1E2532] pb-5">
        <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#F5F6F8]">
          Docker & Tailscale Setup
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#9AA4B2]">
          Ready-to-run configuration files for hosting Holocron Foundry on Windows Docker Desktop and sharing it privately over your Tailnet.
        </p>
      </div>

      {/* Live Storage Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#1E2532] rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden">
        <div className="px-5 py-4">
          <div className="text-xs text-[#8D97A6]">Server Status</div>
          <div className="mt-1 font-mono text-sm font-semibold text-[#F1F3F5]">
            {health?.status === 'ok' ? 'Healthy' : 'Connecting...'}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs text-[#8D97A6]">Storage Mode</div>
          <div className="mt-1 font-mono text-sm font-semibold text-[#F1F3F5]">
            {health?.storageMode ?? 'Local JSON'}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs text-[#8D97A6]">Saved Vault Entries</div>
          <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#D99B38]">
            {health?.entriesCount ?? 0}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs text-[#8D97A6]">Container Port</div>
          <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#F1F3F5]">3000</div>
        </div>
      </div>

      {/* Optional Tailscale Binding Helper */}
      <section className="rounded-xl border border-[#232B38] bg-[#12161E] p-6 space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <label className="flex-1 flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
            <span>Your Windows PC Tailscale IPv4 or MagicDNS (optional)</span>
            <input
              type="text"
              value={tailscaleHost}
              onChange={(e) => setTailscaleHost(e.target.value)}
              placeholder="e.g. 100.82.44.12 or my-pc.tail1234.ts.net"
              className="h-10 rounded-lg border border-[#283141] bg-[#0F131A] px-3 font-mono text-sm text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
            />
          </label>
          <label className="flex h-10 items-center gap-2 rounded-lg border border-[#283141] bg-[#0F131A] px-3.5 text-xs text-[#D6DCE5] cursor-pointer select-none whitespace-nowrap">
            <input
              type="checkbox"
              checked={bindOnlyTailscale}
              onChange={(e) => setBindOnlyTailscale(e.target.checked)}
              className="h-4 w-4 accent-[#D99B38]"
            />
            <span>Bind port strictly to Tailscale IP</span>
          </label>
        </div>

        <p className="text-xs text-[#9AA4B2]">
          Once running, open{' '}
          <span className="font-mono text-[#F5D28E]">{tailnetUrl}</span>{' '}
          from your phone, tablet, or players’ laptops on the same Tailnet.
        </p>
      </section>

      {/* File Viewer */}
      <section className="rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2532] px-4 py-3 bg-[#0F131A]">
          <div className="flex items-center gap-1 rounded-lg bg-[#0B0E13] p-1 border border-[#1E2532]">
            {(
              [
                { id: 'compose', label: 'docker-compose.yml' },
                { id: 'dockerfile', label: 'Dockerfile' },
                { id: 'dockerignore', label: '.dockerignore' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-md px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#1D2533] text-[#F5F6F8]'
                    : 'text-[#8D97A6] hover:text-[#D6DCE5]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => copyText(tab, activeText)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#283141] bg-[#171C26] px-3 text-xs font-medium text-[#E5E8EE] hover:border-[#3D495F] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedKey === tab ? <Check className="h-3.5 w-3.5 text-[#D99B38]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedKey === tab ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={() => downloadFile(activeFilename, activeText)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D99B38]/40 bg-[#D99B38]/12 px-3 text-xs font-medium text-[#F5D28E] hover:bg-[#D99B38]/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>

        <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-[#D6DCE5] bg-[#0C0F14]">
          <code>{activeText}</code>
        </pre>
      </section>

      {/* Windows + Docker Desktop + Tailscale Steps */}
      <section className="rounded-xl border border-[#232B38] bg-[#12161E] p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#F1F3F5]">Quick Launch on Windows Docker Desktop</h2>
        <ol className="space-y-4 text-sm text-[#C0C8D4]">
          <li className="space-y-2">
            <p>
              <span className="font-mono text-[#D99B38] mr-2">01.</span>
              Make sure <strong className="text-[#F1F3F5]">Dockerfile</strong>,{' '}
              <strong className="text-[#F1F3F5]">docker-compose.yml</strong>, and{' '}
              <strong className="text-[#F1F3F5]">.dockerignore</strong> sit in the project root folder.
            </p>
          </li>
          <li className="space-y-2">
            <p>
              <span className="font-mono text-[#D99B38] mr-2">02.</span>
              Build and start the container in PowerShell (with Docker Desktop running):
            </p>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#1E2532] bg-[#0B0E13] px-4 py-2.5 font-mono text-xs text-[#E5E8EE]">
              <code className="overflow-x-auto">docker compose up -d --build</code>
              <button
                type="button"
                onClick={() => copyText('cmd-up', 'docker compose up -d --build')}
                className="text-[#9AA4B2] hover:text-[#F5F6F8] shrink-0 cursor-pointer"
                aria-label="Copy docker compose command"
              >
                {copiedKey === 'cmd-up' ? <Check className="h-3.5 w-3.5 text-[#D99B38]" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </li>
          <li className="space-y-2">
            <p>
              <span className="font-mono text-[#D99B38] mr-2">03.</span>
              Check your Tailscale IP address or expose cleanly with HTTPS via Tailscale Serve:
            </p>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#1E2532] bg-[#0B0E13] px-4 py-2.5 font-mono text-xs text-[#E5E8EE]">
              <code className="overflow-x-auto">tailscale serve --bg 3000</code>
              <button
                type="button"
                onClick={() => copyText('cmd-ts', 'tailscale serve --bg 3000')}
                className="text-[#9AA4B2] hover:text-[#F5F6F8] shrink-0 cursor-pointer"
                aria-label="Copy tailscale serve command"
              >
                {copiedKey === 'cmd-ts' ? <Check className="h-3.5 w-3.5 text-[#D99B38]" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </li>
        </ol>
        <p className="pt-1 text-xs text-[#8D97A6]">
          Saved NPCs, starships, encounters, and roll history persist inside the{' '}
          <span className="font-mono text-[#D6DCE5]">holocron_data</span> named Docker volume at{' '}
          <span className="font-mono text-[#D6DCE5]">/app/data/vault.json</span>, so rebuilding the container never wipes your campaign.
        </p>
      </section>
    </div>
  );
}
