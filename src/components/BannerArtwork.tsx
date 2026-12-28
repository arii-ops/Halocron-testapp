import { useState } from 'react';
import type { GeneratorCategory } from '../types';

const IMAGE_BANNERS: Partial<Record<GeneratorCategory, { src: string; alt: string }>> = {
  planet: {
    src: '/src/assets/images/sw5e_banner_planet_1798266771818.jpg',
    alt: 'Frontier exoplanet with an industrial orbital ring in amber sunrise light',
  },
  starship: {
    src: '/src/assets/images/sw5e_banner_starship_1798266772734.jpg',
    alt: 'Weathered freighter starship resting inside a dark hangar bay',
  },
  loot: {
    src: '/src/assets/images/sw5e_banner_loot_1798266772790.jpg',
    alt: 'Open tactical metal crate containing credits, sidearm parts, and an amber holocron',
  },
};

function FallbackSvgPattern({ category }: { category: GeneratorCategory }) {
  if (category === 'npc') {
    return (
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-55"
        viewBox="0 0 1200 260"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="npcGlow" cx="78%" cy="48%" r="45%">
            <stop offset="0%" stopColor="#D99B38" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0E1219" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="260" fill="#10141C" />
        <rect width="1200" height="260" fill="url(#npcGlow)" />
        <circle cx="940" cy="130" r="92" fill="none" stroke="#D99B38" strokeOpacity="0.25" strokeWidth="1" />
        <circle cx="940" cy="130" r="142" fill="none" stroke="#D99B38" strokeOpacity="0.14" strokeDasharray="4 8" strokeWidth="1" />
        <circle cx="940" cy="130" r="196" fill="none" stroke="#64748B" strokeOpacity="0.16" strokeWidth="1" />
        <path d="M760 130 H1120 M940 20 V240" stroke="#D99B38" strokeOpacity="0.16" strokeWidth="1" />
        <path d="M0 190 H1200 M0 220 H1200" stroke="#262E3D" strokeOpacity="0.45" strokeWidth="1" />
      </svg>
    );
  }

  if (category === 'encounter') {
    return (
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-65"
        viewBox="0 0 1200 260"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="encGlow" cx="74%" cy="52%" r="42%">
            <stop offset="0%" stopColor="#B86B2B" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0E1219" stopOpacity="0" />
          </radialGradient>
          <pattern id="tacticalGrid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#263042" strokeOpacity="0.45" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1200" height="260" fill="#0F131A" />
        <rect width="1200" height="260" fill="url(#tacticalGrid)" />
        <rect width="1200" height="260" fill="url(#encGlow)" />
        <polygon points="880,68 940,104 940,172 880,208 820,172 820,104" fill="none" stroke="#D99B38" strokeOpacity="0.32" strokeWidth="1.2" />
        <polygon points="995,88 1035,112 1035,158 995,182 955,158 955,112" fill="none" stroke="#D99B38" strokeOpacity="0.18" strokeWidth="1" />
        <circle cx="880" cy="138" r="5" fill="#D99B38" fillOpacity="0.7" />
        <circle cx="995" cy="135" r="4" fill="#94A3B8" fillOpacity="0.55" />
      </svg>
    );
  }

  if (category === 'power') {
    return (
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-60"
        viewBox="0 0 1200 260"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="pwrGlow" cx="76%" cy="50%" r="44%">
            <stop offset="0%" stopColor="#D99B38" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#0E1219" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="260" fill="#0F131B" />
        <rect width="1200" height="260" fill="url(#pwrGlow)" />
        <circle cx="920" cy="130" r="64" fill="none" stroke="#D99B38" strokeOpacity="0.34" strokeWidth="1" />
        <circle cx="920" cy="130" r="108" fill="none" stroke="#D99B38" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="3 7" />
        <polygon points="920,42 996,130 920,218 844,130" fill="none" stroke="#D99B38" strokeOpacity="0.28" strokeWidth="1.2" />
        <line x1="760" y1="130" x2="1080" y2="130" stroke="#64748B" strokeOpacity="0.22" strokeWidth="1" />
      </svg>
    );
  }

  if (category === 'downtime') {
    return (
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-60"
        viewBox="0 0 1200 260"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="dtGlow" cx="74%" cy="42%" r="45%">
            <stop offset="0%" stopColor="#B87A2A" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0E1219" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="260" fill="#10141C" />
        <rect width="1200" height="260" fill="url(#dtGlow)" />
        <rect x="810" y="64" width="210" height="132" rx="8" fill="none" stroke="#D99B38" strokeOpacity="0.26" strokeWidth="1" />
        <line x1="836" y1="100" x2="994" y2="100" stroke="#D99B38" strokeOpacity="0.25" strokeWidth="1" />
        <line x1="836" y1="128" x2="950" y2="128" stroke="#64748B" strokeOpacity="0.3" strokeWidth="1" />
        <line x1="836" y1="156" x2="972" y2="156" stroke="#64748B" strokeOpacity="0.25" strokeWidth="1" />
      </svg>
    );
  }

  if (category === 'mandalorian') {
    return (
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-65"
        viewBox="0 0 1200 260"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="mandoGlow" cx="76%" cy="50%" r="44%">
            <stop offset="0%" stopColor="#D99B38" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#0E1219" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="260" fill="#0F131A" />
        <rect width="1200" height="260" fill="url(#mandoGlow)" />
        <polygon points="920,42 982,78 982,158 920,218 858,158 858,78" fill="none" stroke="#69B3A2" strokeOpacity="0.28" strokeWidth="1.2" />
        <path d="M874 106 H966 M920 106 V190" stroke="#D99B38" strokeOpacity="0.42" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="920" cy="130" r="112" fill="none" stroke="#64748B" strokeOpacity="0.16" strokeDasharray="6 6" strokeWidth="1" />
        <line x1="720" y1="204" x2="1120" y2="204" stroke="#262E3D" strokeOpacity="0.55" strokeWidth="1" />
      </svg>
    );
  }

  if (category === 'relic') {
    return (
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-65"
        viewBox="0 0 1200 260"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="relicGlow" cx="76%" cy="50%" r="46%">
            <stop offset="0%" stopColor="#B84B3E" stopOpacity="0.30" />
            <stop offset="100%" stopColor="#0E1219" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="260" fill="#0F1117" />
        <rect width="1200" height="260" fill="url(#relicGlow)" />
        <polygon points="920,38 1004,192 836,192" fill="none" stroke="#D99B38" strokeOpacity="0.34" strokeWidth="1.2" />
        <polygon points="920,76 968,170 872,170" fill="none" stroke="#B84B3E" strokeOpacity="0.38" strokeWidth="1.1" />
        <line x1="920" y1="38" x2="920" y2="192" stroke="#D99B38" strokeOpacity="0.22" strokeWidth="1" />
        <circle cx="920" cy="140" r="102" fill="none" stroke="#64748B" strokeOpacity="0.16" strokeWidth="1" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 h-full w-full opacity-60"
      viewBox="0 0 1200 260"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id="cantinaGlow" cx="76%" cy="35%" r="50%">
          <stop offset="0%" stopColor="#D99B38" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0E1219" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="260" fill="#10131A" />
      <rect width="1200" height="260" fill="url(#cantinaGlow)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect
          key={i}
          x={740 + i * 32}
          y={190 - ((i * 37) % 85)}
          width="14"
          height={(i * 37) % 85}
          fill="#D99B38"
          fillOpacity={0.1 + (i % 3) * 0.06}
        />
      ))}
      <line x1="680" y1="190" x2="1160" y2="190" stroke="#D99B38" strokeOpacity="0.28" strokeWidth="1" />
    </svg>
  );
}

interface BannerArtworkProps {
  category: GeneratorCategory;
  heading: string;
  description: string;
}

export function BannerArtwork({ category, heading, description }: BannerArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const img = IMAGE_BANNERS[category];

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#232B38] bg-[#10141C] min-h-[144px] flex items-end">
      {img && !imgFailed ? (
        <img
          src={img.src}
          alt={img.alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
        />
      ) : (
        <FallbackSvgPattern category={category} />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0B0E13]/95 via-[#0B0E13]/75 to-[#0B0E13]/25"
      />
      <div className="relative z-10 w-full px-6 py-6 md:px-7 md:py-7">
        <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#F5F6F8]">
          {heading}
        </h1>
        <p className="mt-1.5 max-w-xl text-sm text-[#B3BCC9] leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}
