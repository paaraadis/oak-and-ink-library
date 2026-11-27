import type { KnickKnackKind } from "@/data/types";

export interface KnickKnackMeta {
  kind: KnickKnackKind;
  label: string;
  description: string;
}

export const KNICK_KNACK_OPTIONS: KnickKnackMeta[] = [
  { kind: "pothos-plant", label: "Potted Pothos Plant", description: "Trailing green leaves in a terracotta pot" },
  { kind: "brass-bookends", label: "Brass Bookends", description: "Polished vintage brass L-shaped bookends" },
  { kind: "vintage-typewriter", label: "Vintage Typewriter", description: "Classic black desk typewriter with paper" },
  { kind: "steaming-mug", label: "Steaming Mug", description: "Warm ceramic reading mug with gentle steam" },
  { kind: "candle", label: "Pillar Candle", description: "Soft glowing cream candle in a brass dish" },
  { kind: "red-balloon", label: "Red Balloon", description: "Glossy red balloon tied neatly to the shelf" },
  { kind: "book-stack", label: "Horizontal Book Stack", description: "Three vintage hardcovers stacked flat" },
];

export function getKnickKnackLabel(kind: KnickKnackKind): string {
  return KNICK_KNACK_OPTIONS.find((k) => k.kind === kind)?.label ?? "Knick-Knack";
}

export function KnickKnackSvg({ kind, className }: { kind: KnickKnackKind; className?: string }) {
  switch (kind) {
    case "pothos-plant":
      return (
        <svg viewBox="0 0 96 128" className={className} aria-hidden="true">
          <ellipse cx="48" cy="122" rx="28" ry="4" fill="#221208" opacity="0.35" />
          <path d="M26 74 L70 74 L63 120 L33 120 Z" fill="#b85b35" />
          <path d="M22 66 L74 66 L72 78 L24 78 Z" fill="#c9683f" stroke="#8f4020" strokeWidth="1.5" />
          <ellipse cx="48" cy="67" rx="22" ry="4" fill="#4e2e1a" />
          <path d="M48 66 C45 48, 30 35, 18 32" stroke="#2f6636" strokeWidth="3" fill="none" />
          <path d="M48 66 C52 44, 65 30, 79 28" stroke="#2f6636" strokeWidth="3" fill="none" />
          <path d="M48 66 C48 44, 49 26, 46 14" stroke="#2b5d31" strokeWidth="3" fill="none" />
          <path d="M36 68 C22 76, 16 92, 19 108" stroke="#2f6636" strokeWidth="2.5" fill="none" />
          <path d="M60 68 C73 77, 79 91, 75 106" stroke="#2f6636" strokeWidth="2.5" fill="none" />
          <ellipse cx="20" cy="34" rx="11" ry="7" transform="rotate(-20 20 34)" fill="#4c8c4a" />
          <ellipse cx="36" cy="40" rx="12" ry="8" transform="rotate(-35 36 40)" fill="#3b783c" />
          <ellipse cx="47" cy="20" rx="10" ry="13" fill="#54994f" />
          <ellipse cx="64" cy="36" rx="12" ry="8" transform="rotate(28 64 36)" fill="#438343" />
          <ellipse cx="78" cy="30" rx="10" ry="7" transform="rotate(18 78 30)" fill="#589d52" />
          <ellipse cx="18" cy="90" rx="8" ry="11" transform="rotate(18 18 90)" fill="#458544" />
          <ellipse cx="20" cy="108" rx="7" ry="9" transform="rotate(-10 20 108)" fill="#569b50" />
          <ellipse cx="76" cy="92" rx="8" ry="11" transform="rotate(-16 76 92)" fill="#407c40" />
          <ellipse cx="74" cy="107" rx="7" ry="9" transform="rotate(12 74 107)" fill="#52954e" />
        </svg>
      );
    case "brass-bookends":
      return (
        <svg viewBox="0 0 88 128" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="brassG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f2d586" />
              <stop offset="45%" stopColor="#c7963d" />
              <stop offset="100%" stopColor="#865d1e" />
            </linearGradient>
          </defs>
          <rect x="10" y="114" width="68" height="9" rx="2" fill="url(#brassG)" stroke="#684715" strokeWidth="1.5" />
          <path d="M16 114 L16 34 C16 24 28 22 36 30 C44 38 46 58 46 78 L46 114 Z" fill="url(#brassG)" stroke="#684715" strokeWidth="1.5" />
          <circle cx="30" cy="54" r="9" fill="#f7e2a4" stroke="#8a601f" strokeWidth="2" />
          <path d="M56 114 L56 42 C56 34 66 32 72 40 L72 114 Z" fill="url(#brassG)" stroke="#684715" strokeWidth="1.5" />
          <rect x="21" y="76" width="18" height="28" rx="3" fill="#9a6e24" opacity="0.45" />
        </svg>
      );
    case "vintage-typewriter":
      return (
        <svg viewBox="0 0 116 128" className={className} aria-hidden="true">
          <rect x="30" y="14" width="56" height="44" rx="2" fill="#f7f0df" stroke="#b9a98e" strokeWidth="1.5" />
          <line x1="38" y1="25" x2="76" y2="25" stroke="#7d6e5a" strokeWidth="2" />
          <line x1="38" y1="33" x2="70" y2="33" stroke="#7d6e5a" strokeWidth="2" />
          <line x1="38" y1="41" x2="62" y2="41" stroke="#7d6e5a" strokeWidth="2" />
          <rect x="14" y="48" width="88" height="12" rx="5" fill="#2c2623" />
          <circle cx="11" cy="54" r="5" fill="#c9a24c" />
          <circle cx="105" cy="54" r="5" fill="#c9a24c" />
          <path d="M16 60 L100 60 L108 116 C108 120 104 122 100 122 L16 122 C12 122 8 120 8 116 Z" fill="#292421" stroke="#161311" strokeWidth="1.5" />
          <rect x="24" y="64" width="68" height="14" rx="3" fill="#3f3834" />
          <rect x="44" y="68" width="28" height="6" rx="2" fill="#d3ad5a" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <circle key={`r1-${i}`} cx={24 + i * 11} cy="90" r="4.2" fill="#f4ebda" stroke="#8c7a62" strokeWidth="1.2" />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={`r2-${i}`} cx={29 + i * 11} cy="101" r="4.2" fill="#f4ebda" stroke="#8c7a62" strokeWidth="1.2" />
          ))}
          <rect x="34" y="110" width="48" height="6" rx="3" fill="#463f3b" />
        </svg>
      );
    case "steaming-mug":
      return (
        <svg viewBox="0 0 92 128" className={className} aria-hidden="true">
          <g className="animate-steam">
            <path d="M32 54 C28 42, 38 34, 33 22" stroke="#f6ebd8" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M46 50 C42 36, 52 28, 47 16" stroke="#f6ebd8" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M58 56 C55 44, 63 38, 59 26" stroke="#f6ebd8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
          <path d="M68 74 C83 74, 84 104, 67 104" stroke="#d9c6a5" strokeWidth="8" fill="none" strokeLinecap="round" />
          <rect x="16" y="64" width="54" height="56" rx="9" fill="#e7d6b9" stroke="#9e8765" strokeWidth="1.8" />
          <ellipse cx="43" cy="66" rx="25" ry="6" fill="#59351e" />
          <path d="M18 82 L68 82 L68 96 L18 96 Z" fill="#9c4230" opacity="0.88" />
          <path d="M18 85 L68 85 M18 93 L68 93" stroke="#e5c171" strokeWidth="1.5" />
        </svg>
      );
    case "candle":
      return (
        <svg viewBox="0 0 84 128" className={className} aria-hidden="true">
          <g className="animate-flicker">
            <ellipse cx="42" cy="30" rx="14" ry="18" fill="#f7c85c" opacity="0.28" />
            <path d="M42 16 C48 25, 49 34, 42 40 C35 34, 36 25, 42 16 Z" fill="#f5a524" />
            <path d="M42 24 C45 29, 45 34, 42 38 C39 34, 39 29, 42 24 Z" fill="#fff2b2" />
          </g>
          <line x1="42" y1="39" x2="42" y2="46" stroke="#2c221b" strokeWidth="2" />
          <rect x="24" y="46" width="36" height="66" rx="4" fill="#f6ecda" stroke="#c8b79d" strokeWidth="1.5" />
          <path d="M24 54 C30 58, 33 50, 38 56 C44 62, 48 52, 60 55 L60 47 L24 47 Z" fill="#fffaf0" />
          <ellipse cx="42" cy="114" rx="30" ry="7" fill="#c6953d" stroke="#7c5619" strokeWidth="1.5" />
          <ellipse cx="42" cy="112" rx="22" ry="4" fill="#e5bf6c" />
        </svg>
      );
    case "red-balloon":
      return (
        <svg viewBox="0 0 88 128" className={className} aria-hidden="true">
          <path d="M44 76 C40 90, 49 102, 43 122" stroke="#e9dcc4" strokeWidth="2.2" fill="none" />
          <ellipse cx="44" cy="40" rx="27" ry="33" fill="#c62222" stroke="#7f1212" strokeWidth="1.5" />
          <ellipse cx="34" cy="27" rx="8" ry="13" transform="rotate(-18 34 27)" fill="#f27a7a" opacity="0.55" />
          <polygon points="44,72 39,79 49,79" fill="#a81b1b" />
          <ellipse cx="43" cy="122" rx="8" ry="3" fill="#a67930" />
        </svg>
      );
    case "book-stack":
      return (
        <svg viewBox="0 0 118 128" className={className} aria-hidden="true">
          <rect x="8" y="96" width="102" height="24" rx="3" fill="#5e2a28" stroke="#361413" strokeWidth="1.5" />
          <rect x="16" y="102" width="86" height="12" fill="#f3e8d2" />
          <line x1="18" y1="106" x2="100" y2="106" stroke="#c8b89b" strokeWidth="1.2" />
          <line x1="18" y1="110" x2="100" y2="110" stroke="#c8b89b" strokeWidth="1.2" />
          <rect x="14" y="72" width="90" height="24" rx="3" fill="#2c4f3e" stroke="#182e23" strokeWidth="1.5" />
          <rect x="24" y="78" width="70" height="12" rx="1" fill="#3a6550" />
          <line x1="20" y1="74" x2="20" y2="94" stroke="#deb761" strokeWidth="2.5" />
          <line x1="98" y1="74" x2="98" y2="94" stroke="#deb761" strokeWidth="2.5" />
          <rect x="22" y="50" width="76" height="22" rx="3" fill="#2d3e5e" stroke="#182338" strokeWidth="1.5" />
          <line x1="30" y1="53" x2="30" y2="69" stroke="#e4c272" strokeWidth="2" />
          <line x1="90" y1="53" x2="90" y2="69" stroke="#e4c272" strokeWidth="2" />
          <rect x="40" y="57" width="40" height="8" rx="1" fill="#e4c272" opacity="0.82" />
        </svg>
      );
  }
}