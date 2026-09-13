import { cn } from "@/lib/utils";

/**
 * Texnik chizma plitkasi.
 *
 * Fitting, truba, kran kabi mahsulotlarning toza katalog fotosi yo'q —
 * sanoat kataloglarida ular chizma bilan ko'rsatiladi. Shu yerda ham
 * bitta uslubdagi chizma + o'lcham yozuvi ishlatiladi.
 * Nevo o'z fotolarini bergach, o'rniga rasm qo'yiladi.
 */
type Props = { art: string; label?: string; title?: string; className?: string };

const S = { line: "#1E3A8A", soft: "#93A9D8", fill: "#E8EEFA", fill2: "#D3DEF3" };

function G({ children }: { children: React.ReactNode }) {
  return (
    <g fill="none" stroke={S.line} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </g>
  );
}

const ART: Record<string, React.ReactNode> = {
  truba: (
    <G>
      <rect x="24" y="78" width="152" height="44" rx="6" fill={S.fill} />
      <path d="M44 78v44M156 78v44" stroke={S.soft} />
      <ellipse cx="176" cy="100" rx="9" ry="22" fill={S.fill2} />
    </G>
  ),
  mufta: (
    <G>
      <rect x="40" y="74" width="120" height="52" rx="8" fill={S.fill} />
      <path d="M70 74v52M130 74v52" stroke={S.soft} />
      <path d="M24 86h16v28H24zM160 86h16v28h-16z" fill={S.fill2} />
    </G>
  ),
  troynik: (
    <G>
      <rect x="24" y="82" width="152" height="40" rx="6" fill={S.fill} />
      <rect x="82" y="24" width="36" height="60" rx="6" fill={S.fill} />
      <path d="M64 82v40M136 82v40" stroke={S.soft} />
    </G>
  ),
  burchak: (
    <G>
      <path d="M28 118h60a24 24 0 0 0 24-24V34" stroke={S.line} strokeWidth="34" strokeLinecap="butt" opacity=".14" />
      <path d="M28 118h60a24 24 0 0 0 24-24V34" />
      <path d="M28 100v36M96 34h32" stroke={S.soft} />
    </G>
  ),
  zaglushka: (
    <G>
      <path d="M62 74h80a8 8 0 0 1 8 8v36a8 8 0 0 1-8 8H62z" fill={S.fill} />
      <path d="M40 82h22v36H40z" fill={S.fill2} />
      <path d="M86 74v52M112 74v52" stroke={S.soft} />
    </G>
  ),
  adapter: (
    <G>
      <path d="M28 70h56l40 18v24l-40 18H28z" fill={S.fill} />
      <path d="M124 84h48v32h-48z" fill={S.fill2} />
      <path d="M54 70v60" stroke={S.soft} />
    </G>
  ),
  sharkran: (
    <G>
      <circle cx="100" cy="104" r="34" fill={S.fill} />
      <path d="M24 90h42v28H24zM134 90h42v28h-42z" fill={S.fill2} />
      <path d="M100 70V30M78 30h44" strokeWidth="8" />
    </G>
  ),
  ventil: (
    <G>
      <path d="M70 76h60v56H70z" fill={S.fill} />
      <path d="M24 90h46v28H24zM130 90h46v28h-46z" fill={S.fill2} />
      <path d="M100 76V38" strokeWidth="6" />
      <ellipse cx="100" cy="32" rx="34" ry="9" />
    </G>
  ),
  filtr: (
    <G>
      <path d="M24 88h48v32H24zM128 88h48v32h-48z" fill={S.fill2} />
      <path d="M72 78h56v52H72z" fill={S.fill} />
      <path d="M128 118l30 34" strokeWidth="16" strokeLinecap="butt" opacity=".18" />
      <path d="M128 118l30 34" />
      <path d="M86 78v52M114 78v52" stroke={S.soft} />
    </G>
  ),
  shlang: (
    <G>
      <path d="M46 100c0-26 108-26 108 0s-108 26-108 0" opacity="0" />
      <path d="M52 60c30 0 30 80 96 80" strokeWidth="20" strokeLinecap="round" opacity=".15" />
      <path d="M52 60c30 0 30 80 96 80" />
      <path d="M30 48h30v24H30zM148 128h30v24h-30z" fill={S.fill2} />
    </G>
  ),
  krestovina: (
    <G>
      <rect x="24" y="84" width="152" height="36" rx="6" fill={S.fill} />
      <rect x="82" y="24" width="36" height="152" rx="6" fill={S.fill} />
      <path d="M60 84v36M140 84v36" stroke={S.soft} />
    </G>
  ),
  klapan: (
    <G>
      <rect x="46" y="76" width="108" height="50" rx="8" fill={S.fill} />
      <path d="M24 88h22v26H24zM154 88h22v26h-22z" fill={S.fill2} />
      <path d="M84 88l30 13-30 13z" fill={S.soft} stroke="none" />
      <path d="M124 84v34" stroke={S.soft} />
    </G>
  ),
  nipel: (
    <G>
      <rect x="52" y="86" width="96" height="30" rx="4" fill={S.fill} />
      <path d="M62 86v30M76 86v30M124 86v30M138 86v30" stroke={S.soft} />
      <path d="M96 76v50" stroke={S.line} />
    </G>
  ),
  germetik: (
    <G>
      <path d="M74 54h52v104H74z" fill={S.fill} />
      <path d="M92 54V34h16v20" />
      <path d="M100 34l0-16" strokeWidth="6" />
      <path d="M74 84h52M74 128h52" stroke={S.soft} />
    </G>
  ),
  kopik: (
    <G>
      <rect x="70" y="52" width="60" height="106" rx="10" fill={S.fill} />
      <path d="M88 52V34h24v18" />
      <path d="M100 34c0-12 22-12 22 0" strokeWidth="5" />
      <path d="M70 90h60" stroke={S.soft} />
    </G>
  ),
  lenta: (
    <G>
      <circle cx="100" cy="100" r="58" fill={S.fill} />
      <circle cx="100" cy="100" r="24" fill="#fff" />
      <path d="M100 42v18M100 140v18" stroke={S.soft} />
    </G>
  ),
  radiator: (
    <G>
      <rect x="34" y="52" width="132" height="96" rx="8" fill={S.fill} />
      <path d="M62 52v96M86 52v96M110 52v96M134 52v96" stroke={S.soft} />
      <path d="M34 74h132M34 126h132" stroke={S.soft} />
    </G>
  ),
  kollektor: (
    <G>
      <rect x="26" y="86" width="148" height="30" rx="8" fill={S.fill} />
      <path d="M56 86V50M92 86V50M128 86V50M158 86V50" strokeWidth="7" />
      <circle cx="56" cy="44" r="9" fill={S.fill2} />
      <circle cx="92" cy="44" r="9" fill={S.fill2} />
      <circle cx="128" cy="44" r="9" fill={S.fill2} />
      <circle cx="158" cy="44" r="9" fill={S.fill2} />
      <path d="M26 116v22M174 116v22" />
    </G>
  ),
  bak: (
    <G>
      <rect x="52" y="40" width="96" height="112" rx="16" fill={S.fill} />
      <path d="M52 96h96" stroke={S.soft} />
      <path d="M100 152v20M76 172h48" />
    </G>
  ),
  kotyol: (
    <G>
      <rect x="44" y="34" width="112" height="120" rx="10" fill={S.fill} />
      <rect x="62" y="54" width="76" height="34" rx="5" fill="#fff" />
      <circle cx="76" cy="114" r="8" fill={S.fill2} />
      <circle cx="100" cy="114" r="8" fill={S.fill2} />
      <path d="M66 154v18M134 154v18" />
    </G>
  ),
  nasos: (
    <G>
      <circle cx="100" cy="100" r="42" fill={S.fill} />
      <circle cx="100" cy="100" r="16" fill={S.fill2} />
      <path d="M24 86h34v28H24zM142 86h34v28h-34z" fill={S.fill2} />
      <path d="M100 58v-18" />
    </G>
  ),
  asbob: (
    <G>
      <path d="M132 40a34 34 0 0 0-42 44L44 130a12 12 0 0 0 17 17l46-46a34 34 0 0 0 44-42l-24 24-18-4-4-18z" fill={S.fill} />
    </G>
  ),
  klipsa: (
    <G>
      <path d="M60 60a44 44 0 1 0 0 80" />
      <path d="M60 60h80M60 140h80" />
      <circle cx="150" cy="60" r="9" fill={S.fill2} />
      <circle cx="150" cy="140" r="9" fill={S.fill2} />
    </G>
  ),
};

const FALLBACK = ART.mufta;

export default function ProductArt({ art, label, title, className }: Props) {
  return (
    <div className={cn("relative flex h-full w-full items-center justify-center bg-tintbg", className)}>
      <svg viewBox="0 0 200 200" role="img" aria-label={title ?? "Mahsulot chizmasi"} className="h-full w-full p-[14%]">
        {ART[art] ?? FALLBACK}
      </svg>
      {label && (
        <span className="absolute bottom-2 right-2 rounded-md bg-surface/90 px-1.5 py-0.5 text-[11px] font-semibold text-nevo-blue">
          {label}
        </span>
      )}
    </div>
  );
}
