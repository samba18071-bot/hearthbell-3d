import type { StorySpeakerId } from '../game/types.ts';

/**
 * Handcrafted inline SVG storybook portraits for Hearthbell's cast.
 * Zero external image dependencies — crisp at every DPI.
 */
export const SPEAKER_PORTRAITS: Record<StorySpeakerId, string> = {
  narrator: `<svg viewBox="0 0 64 64" width="44" height="44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="hb-nar-bg" cx="50%" cy="40%" r="60%">
        <stop offset="0%" stop-color="#2a4375"/>
        <stop offset="100%" stop-color="#0b1630"/>
      </radialGradient>
      <radialGradient id="hb-nar-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fff4c4"/>
        <stop offset="60%" stop-color="#f6c25b" stop-opacity="0.5"/>
        <stop offset="100%" stop-color="#f6c25b" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="32" cy="32" r="31" fill="url(#hb-nar-bg)"/>
    <circle cx="32" cy="32" r="22" fill="url(#hb-nar-glow)"/>
    <path d="M32 10 L36.5 27.5 L54 32 L36.5 36.5 L32 54 L27.5 36.5 L10 32 L27.5 27.5 Z" fill="#ffe59e"/>
    <circle cx="32" cy="32" r="4.5" fill="#fffaf0"/>
    <circle cx="17" cy="18" r="1.6" fill="#9de6ff"/>
    <circle cx="48" cy="19" r="1.4" fill="#7eeec0"/>
    <circle cx="47" cy="46" r="1.5" fill="#ffe59e"/>
  </svg>`,

  pip: `<svg viewBox="0 0 64 64" width="44" height="44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="hb-pip-bg" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#294068"/>
        <stop offset="100%" stop-color="#101c36"/>
      </radialGradient>
    </defs>
    <circle cx="32" cy="32" r="31" fill="url(#hb-pip-bg)"/>
    <!-- Crimson cloak shoulders -->
    <path d="M12 59 Q14 43 32 42 Q50 43 52 59 Z" fill="#c9353c"/>
    <path d="M19 46 Q32 52 45 46" stroke="#f7efe4" stroke-width="5" stroke-linecap="round" fill="none"/>
    <!-- Scarf -->
    <path d="M24 46 Q32 50 41 46 L43 55 Q38 56 36 53 L35 48 Q29 50 24 46 Z" fill="#e64949"/>
    <rect x="37" y="53" width="5" height="2.5" rx="1" fill="#f4c158"/>
    <!-- Face -->
    <circle cx="32" cy="33" r="12.5" fill="#f5d4bd"/>
    <circle cx="27.2" cy="33.5" r="1.9" fill="#1d1a1f"/>
    <circle cx="36.8" cy="33.5" r="1.9" fill="#1d1a1f"/>
    <circle cx="26.6" cy="32.9" r="0.6" fill="#fff"/>
    <circle cx="36.2" cy="32.9" r="0.6" fill="#fff"/>
    <ellipse cx="24" cy="37.2" rx="2.7" ry="1.6" fill="#eb8a8e" opacity="0.8"/>
    <ellipse cx="40" cy="37.2" rx="2.7" ry="1.6" fill="#eb8a8e" opacity="0.8"/>
    <path d="M29 38.6 Q32 41.2 35 38.6" stroke="#8a4b38" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    <!-- Knit red winter hat & pom-pom -->
    <path d="M18 27 Q23 11 42 15 Q46 18 46 27 Z" fill="#c9353c"/>
    <rect x="17" y="24" width="30" height="6.5" rx="3.2" fill="#f7efe4"/>
    <circle cx="46.5" cy="17.5" r="4.2" fill="#f7efe4"/>
    <!-- Little lantern glow glint -->
    <circle cx="51" cy="41" r="6" fill="#ffcf6a" opacity="0.28"/>
    <circle cx="51" cy="41" r="2.2" fill="#fff3c4"/>
  </svg>`,

  bram: `<svg viewBox="0 0 64 64" width="44" height="44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="hb-bram-bg" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#38435e"/>
        <stop offset="100%" stop-color="#131c30"/>
      </radialGradient>
    </defs>
    <circle cx="32" cy="32" r="31" fill="url(#hb-bram-bg)"/>
    <!-- Tweed clockmaker coat -->
    <path d="M11 60 Q14 44 32 43 Q50 44 53 60 Z" fill="#4f3d30"/>
    <path d="M28 45 L32 54 L36 45 Z" fill="#f6c25b" opacity="0.85"/>
    <!-- Head & snowy beard -->
    <circle cx="32" cy="32" r="12.5" fill="#ecc4a8"/>
    <path d="M19.5 34 Q19 52 32 53 Q45 52 44.5 34 Q38 40 32 39 Q26 40 19.5 34 Z" fill="#edf3fa"/>
    <path d="M25 36.5 Q32 34.5 39 36.5 Q35 40 32 38.5 Q29 40 25 36.5 Z" fill="#dce6f4"/>
    <!-- Brass spectacles -->
    <circle cx="26.5" cy="30.5" r="4.6" stroke="#f2c15a" stroke-width="1.8" fill="rgba(255,244,200,0.12)"/>
    <circle cx="37.5" cy="30.5" r="4.6" stroke="#f2c15a" stroke-width="1.8" fill="rgba(255,244,200,0.12)"/>
    <line x1="31.1" y1="30.5" x2="32.9" y2="30.5" stroke="#f2c15a" stroke-width="1.6"/>
    <circle cx="26.5" cy="30.5" r="1.4" fill="#1d1a1f"/>
    <circle cx="37.5" cy="30.5" r="1.4" fill="#1d1a1f"/>
    <!-- Warm brown cap & brass badge -->
    <path d="M18 24 Q20 12 32 12 Q44 12 46 24 Z" fill="#3a2f2a"/>
    <rect x="16" y="21.5" width="32" height="5" rx="2.5" fill="#29211d"/>
    <circle cx="32" cy="18" r="2.6" fill="#f2c15a"/>
  </svg>`,

  maren: `<svg viewBox="0 0 64 64" width="44" height="44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="hb-mar-bg" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#4e373a"/>
        <stop offset="100%" stop-color="#191628"/>
      </radialGradient>
    </defs>
    <circle cx="32" cy="32" r="31" fill="url(#hb-mar-bg)"/>
    <!-- Gingerbread baker apron -->
    <path d="M11 60 Q14 44 32 43 Q50 44 53 60 Z" fill="#9c422c"/>
    <path d="M22 45 L42 45 L44 60 L20 60 Z" fill="#fff4e2"/>
    <!-- Warm hair -->
    <circle cx="21" cy="35" r="6" fill="#6b3822"/>
    <circle cx="43" cy="35" r="6" fill="#6b3822"/>
    <!-- Face -->
    <circle cx="32" cy="34" r="12" fill="#f5d1b8"/>
    <circle cx="27.3" cy="33.5" r="1.8" fill="#2a1b16"/>
    <circle cx="36.7" cy="33.5" r="1.8" fill="#2a1b16"/>
    <ellipse cx="24" cy="37.2" rx="2.8" ry="1.6" fill="#e8837c" opacity="0.72"/>
    <ellipse cx="40" cy="37.2" rx="2.8" ry="1.6" fill="#e8837c" opacity="0.72"/>
    <path d="M28.2 38.6 Q32 42 35.8 38.6" stroke="#8a4430" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <!-- Fluffy white baker's toque -->
    <circle cx="25" cy="18" r="6.5" fill="#fff6ea"/>
    <circle cx="32" cy="15.5" r="7.5" fill="#fffaf2"/>
    <circle cx="39" cy="18" r="6.5" fill="#fff6ea"/>
    <rect x="20" y="20" width="24" height="6" rx="2.5" fill="#f2e6d4"/>
    <rect x="20" y="24" width="24" height="2" rx="1" fill="#c9353c"/>
  </svg>`,

  nora: `<svg viewBox="0 0 64 64" width="44" height="44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="hb-nora-bg" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#1d4d4b"/>
        <stop offset="100%" stop-color="#0b1b2b"/>
      </radialGradient>
    </defs>
    <circle cx="32" cy="32" r="31" fill="url(#hb-nora-bg)"/>
    <!-- Emerald caroler cloak -->
    <path d="M11 60 Q14 44 32 43 Q50 44 53 60 Z" fill="#1e6b54"/>
    <path d="M20 45 Q32 51 44 45" stroke="#ffe59e" stroke-width="3" stroke-linecap="round" fill="none"/>
    <!-- Hood framing face -->
    <path d="M16 42 Q15 15 32 14 Q49 15 48 42 Q42 46 32 46 Q22 46 16 42 Z" fill="#1b5946"/>
    <!-- Hair -->
    <path d="M20 35 Q20 22 32 22 Q44 22 44 35 Z" fill="#4f2f24"/>
    <!-- Face -->
    <circle cx="32" cy="34" r="11.2" fill="#f0c8ac"/>
    <circle cx="27.6" cy="33.5" r="1.7" fill="#1d1a1f"/>
    <circle cx="36.4" cy="33.5" r="1.7" fill="#1d1a1f"/>
    <ellipse cx="24.5" cy="37" rx="2.4" ry="1.4" fill="#e68a8a" opacity="0.65"/>
    <ellipse cx="39.5" cy="37" rx="2.4" ry="1.4" fill="#e68a8a" opacity="0.65"/>
    <path d="M28.8 38.8 Q32 41.3 35.2 38.8" stroke="#7d4332" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    <!-- Golden musical sparkle -->
    <path d="M49 14 L50.4 18 L54.5 19.4 L50.4 20.8 L49 25 L47.6 20.8 L43.5 19.4 L47.6 18 Z" fill="#ffe59e"/>
  </svg>`,
};
