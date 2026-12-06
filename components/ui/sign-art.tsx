import { cn } from "@/lib/utils";

/** ISO-style running man, drawn with strokes so it scales crisply at any size. */
export function RunningMan({ className, strokeWidth = 4.5 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="30" cy="8" r="4.2" fill="currentColor" stroke="none" />
      <path d="M27 15 21 28" />
      <path d="M26 17l7 4 5-3" />
      <path d="M26 17l-7 2-4 6" />
      <path d="M21 28l8 5-2 9" />
      <path d="M21 28l-5 8-8 2" />
    </svg>
  );
}

export type SignVariant =
  | "exit"
  | "exit-light"
  | "twin-light"
  | "prohibition"
  | "warning"
  | "mandatory"
  | "direction"
  | "glow"
  | "fire"
  | "fire-exit"
  | "evacuation"
  | "assembly"
  | "tape"
  | "anti-skid";

const Man = ({ x, y, s, color = "#fff" }: { x: number; y: number; s: number; color?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s / 48})`} stroke={color} fill="none" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="30" cy="8" r="4.2" fill={color} stroke="none" />
    <path d="M27 15 21 28M26 17l7 4 5-3M26 17l-7 2-4 6M21 28l8 5-2 9M21 28l-5 8-8 2" />
  </g>
);

const Door = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} stroke="#fff" strokeWidth="5" fill="none" strokeLinejoin="round">
    <path d="M0 0h34v70H0z" />
    <path d="M34 0 18 8v70" />
  </g>
);

const Caption = ({ text, color = "#0f1b2d", y = 182 }: { text: string; color?: string; y?: number }) => (
  <text x="100" y={y} textAnchor="middle" fontFamily="Montserrat, Arial, sans-serif" fontWeight="800" fontSize="17" letterSpacing="1.5" fill={color}>
    {text}
  </text>
);

/** Generated vector sign artwork so products without photos still look finished. */
export function SignArt({ variant, label, className, caption = true }: { variant: SignVariant; label?: string; className?: string; caption?: boolean }) {
  return (
    <svg viewBox="0 0 200 200" className={cn("h-full w-full", className)} role="img" aria-label={label ?? `${variant} sign`}>
      {render(variant, label, caption)}
    </svg>
  );
}

function render(variant: SignVariant, label: string | undefined, caption: boolean) {
  switch (variant) {
    case "exit":
      return (
        <>
          <rect x="18" y="40" width="164" height="108" rx="10" fill="#059669" />
          <rect x="24" y="46" width="152" height="96" rx="6" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
          <Man x={38} y={60} s={68} />
          <Door x={118} y={56} />
          {caption && <Caption text={label ?? "EXIT"} y={176} />}
        </>
      );
    case "exit-light":
      return (
        <>
          <rect x="40" y="26" width="120" height="10" rx="3" fill="#cbd5e1" />
          <rect x="22" y="36" width="156" height="98" rx="12" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
          <rect x="32" y="46" width="136" height="78" rx="6" fill="#10b981" className="anim-glow" />
          <Man x={42} y={56} s={58} />
          <text x="134" y="98" textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight="900" fontSize="26" fill="#fff">
            EXIT
          </text>
          {caption && <Caption text={label ?? "LED EXIT LIGHT"} y={170} />}
        </>
      );
    case "twin-light":
      return (
        <>
          <rect x="44" y="92" width="112" height="54" rx="10" fill="#0f1b2d" />
          <circle cx="62" cy="112" r="4" fill="#10b981" />
          <rect x="74" y="108" width="62" height="8" rx="4" fill="#334155" />
          {[66, 134].map((cx) => (
            <g key={cx}>
              <path d={`M${cx} 92v-14`} stroke="#334155" strokeWidth="6" />
              <circle cx={cx} cy="64" r="20" fill="#1e293b" />
              <circle cx={cx} cy="64" r="13" fill="#fde047" className="anim-glow" />
            </g>
          ))}
          <path d="M40 46 10 24M160 46l30-22" stroke="#fde047" strokeOpacity=".6" strokeWidth="4" strokeLinecap="round" />
          {caption && <Caption text={label ?? "TWIN BEAM"} y={178} />}
        </>
      );
    case "prohibition":
      return (
        <>
          <rect x="34" y="18" width="132" height="150" rx="10" fill="#fff" stroke="#e2e8f0" strokeWidth="2" />
          <rect x="62" y="80" width="72" height="12" rx="2" fill="#0f1b2d" />
          <rect x="120" y="80" width="14" height="12" fill="#f97316" />
          <path d="M138 70c6-8 0-14 4-22" stroke="#94a3b8" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="100" cy="86" r="50" fill="none" stroke="#e11d48" strokeWidth="11" />
          <path d="M65 51 135 121" stroke="#e11d48" strokeWidth="11" />
          <rect x="34" y="146" width="132" height="22" fill="#e11d48" />
          <text x="100" y="162" textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight="800" fontSize="13" fill="#fff" letterSpacing="1">
            {label ?? "NO SMOKING"}
          </text>
        </>
      );
    case "warning":
      return (
        <>
          <rect x="34" y="18" width="132" height="150" rx="10" fill="#facc15" />
          <path d="M100 32 158 132H42Z" fill="#facc15" stroke="#0f1b2d" strokeWidth="9" strokeLinejoin="round" />
          <path d="M106 62 86 100h16l-8 26 24-40h-16l8-24Z" fill="#0f1b2d" />
          <rect x="34" y="146" width="132" height="22" fill="#0f1b2d" />
          <text x="100" y="162" textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight="800" fontSize="12" fill="#facc15" letterSpacing="1">
            {label ?? "HIGH VOLTAGE"}
          </text>
        </>
      );
    case "mandatory":
      return (
        <>
          <rect x="34" y="18" width="132" height="150" rx="10" fill="#fff" stroke="#e2e8f0" strokeWidth="2" />
          <circle cx="100" cy="84" r="52" fill="#1d4ed8" />
          <path d="M66 96c0-22 15-38 34-38s34 16 34 38Z" fill="#fff" />
          <rect x="60" y="94" width="80" height="10" rx="4" fill="#fff" />
          <path d="M100 58v38" stroke="#1d4ed8" strokeWidth="4" />
          <rect x="34" y="146" width="132" height="22" fill="#1d4ed8" />
          <text x="100" y="162" textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight="800" fontSize="12" fill="#fff" letterSpacing="1">
            {label ?? "WEAR HELMET"}
          </text>
        </>
      );
    case "direction":
      return (
        <>
          <rect x="14" y="56" width="172" height="80" rx="10" fill="#059669" />
          <Man x={24} y={66} s={60} />
          <rect x="88" y="66" width="2" height="60" fill="#fff" fillOpacity=".4" />
          <path d="M104 96h52M140 78l18 18-18 18" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {caption && <Caption text={label ?? "THIS WAY"} y={170} />}
        </>
      );
    case "glow":
      return (
        <>
          <rect x="0" y="0" width="200" height="200" rx="16" fill="#0f1b2d" />
          <rect x="22" y="46" width="156" height="96" rx="10" fill="#bef264" fillOpacity=".12" stroke="#bef264" strokeWidth="3" className="anim-glow" />
          <g className="anim-glow">
            <Man x={34} y={58} s={70} color="#d9f99d" />
            <path d="M120 70h38v62h-38z M158 70l-14 6v56" stroke="#d9f99d" strokeWidth="5" fill="none" strokeLinejoin="round" />
          </g>
          {caption && <Caption text={label ?? "GLOWS 8+ HRS"} color="#d9f99d" y={176} />}
        </>
      );
    case "fire":
      return (
        <>
          <rect x="34" y="18" width="132" height="150" rx="10" fill="#e11d48" />
          <rect x="84" y="56" width="32" height="74" rx="10" fill="#fff" />
          <rect x="92" y="42" width="16" height="16" rx="3" fill="#fff" />
          <path d="M108 48h20l6 10" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />
          <rect x="90" y="76" width="20" height="18" rx="2" fill="#e11d48" />
          <path d="M60 128c-8-12 2-20 0-32 10 6 14 16 10 26M140 128c8-12-2-20 0-32-10 6-14 16-10 26" fill="#fde047" />
          <rect x="34" y="146" width="132" height="22" fill="#be123c" />
          <text x="100" y="162" textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight="800" fontSize="11" fill="#fff" letterSpacing="1">
            {label ?? "FIRE EXTINGUISHER"}
          </text>
        </>
      );
    case "fire-exit":
      return (
        <>
          <rect x="14" y="40" width="172" height="110" rx="10" fill="#059669" />
          <text x="100" y="78" textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight="900" fontSize="22" fill="#fff" letterSpacing="2">
            FIRE EXIT
          </text>
          <text x="100" y="104" textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight="700" fontSize="12" fill="#fff" fillOpacity=".85">
            KEEP CLEAR
          </text>
          <rect x="40" y="116" width="120" height="16" rx="8" fill="#fff" fillOpacity=".25" />
          <rect x="40" y="116" width="70" height="16" rx="8" fill="#fff" />
          {caption && <Caption text={label ?? "PUSH BAR TO OPEN"} y={180} />}
        </>
      );
    case "evacuation":
      return (
        <>
          <rect x="16" y="16" width="168" height="168" rx="10" fill="#fff" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="16" y="16" width="168" height="26" rx="10" fill="#059669" />
          <text x="100" y="34" textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight="800" fontSize="12" fill="#fff" letterSpacing="1">
            {label ?? "EVACUATION PLAN"}
          </text>
          <g stroke="#334155" strokeWidth="3" fill="#f1f5f9">
            <rect x="30" y="54" width="60" height="44" />
            <rect x="110" y="54" width="60" height="44" />
            <rect x="30" y="118" width="60" height="50" />
            <rect x="110" y="118" width="60" height="50" />
          </g>
          <path d="M60 98v10h80V98M100 108v62" stroke="#10b981" strokeWidth="5" fill="none" strokeDasharray="7 5" strokeLinecap="round" />
          <circle cx="60" cy="76" r="7" fill="#e11d48" />
          <rect x="88" y="160" width="24" height="14" rx="2" fill="#059669" />
        </>
      );
    case "assembly":
      return (
        <>
          <rect x="30" y="18" width="140" height="150" rx="10" fill="#059669" />
          <g fill="#fff">
            {[
              [100, 62],
              [70, 76],
              [130, 76],
              [84, 104],
              [116, 104],
            ].map(([cx, cy]) => (
              <g key={`${cx}-${cy}`}>
                <circle cx={cx} cy={cy - 12} r="7" />
                <rect x={cx - 8} y={cy - 3} width="16" height="22" rx="7" />
              </g>
            ))}
          </g>
          <path d="M56 40h88M56 140h88" stroke="#fff" strokeWidth="4" strokeDasharray="2 8" strokeLinecap="round" />
          {caption && <Caption text={label ?? "ASSEMBLY POINT"} y={190} />}
        </>
      );
    case "tape":
      return (
        <>
          <defs>
            <pattern id="hz" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="11" height="22" fill="#facc15" />
              <rect x="11" width="11" height="22" fill="#0f1b2d" />
            </pattern>
          </defs>
          <path d="M100 120h86v40h-86z" fill="url(#hz)" />
          <circle cx="86" cy="100" r="66" fill="url(#hz)" />
          <circle cx="86" cy="100" r="66" fill="none" stroke="#0f1b2d" strokeOpacity=".2" strokeWidth="2" />
          <circle cx="86" cy="100" r="30" fill="#f6f7fb" stroke="#cbd5e1" strokeWidth="6" />
        </>
      );
    case "anti-skid":
      return (
        <>
          <defs>
            <pattern id="grit" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="#1e293b" />
              <circle cx="2" cy="2" r="1.1" fill="#64748b" />
              <circle cx="6" cy="5" r="0.9" fill="#94a3b8" />
            </pattern>
          </defs>
          <path d="M20 150 70 120h110l-50 30z" fill="#e2e8f0" />
          <path d="M20 110 70 80h110l-50 30z" fill="#e2e8f0" />
          <path d="M20 70 70 40h110l-50 30z" fill="#e2e8f0" />
          {[150, 110, 70].map((y) => (
            <path key={y} d={`M24 ${y - 2} 74 ${y - 32}h22l-50 30z`} fill="url(#grit)" />
          ))}
          {caption && <Caption text={label ?? "ANTI-SKID"} y={186} />}
        </>
      );
  }
}
