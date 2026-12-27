// Original rank crests, drawn in SVG: each rank adds detail to the last,
// so the ladder reads as a progression at a glance.
type RankKey = "E" | "D" | "C" | "B" | "A" | "S";

function polygon(sides: number, r: number, rotate = -90) {
  return Array.from({ length: sides }, (_, i) => {
    const a = ((rotate + (360 / sides) * i) * Math.PI) / 180;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(" ");
}
function star(points: number, outer: number, inner: number) {
  return Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = ((-90 + (180 / points) * i) * Math.PI) / 180;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(" ");
}
const chevron = (y: number, w = 14, h = 8) => `M${50 - w},${y + h} L50,${y} L${50 + w},${y + h}`;

export function RankEmblem({ rank, color, size = 96, lit = true }: { rank: RankKey; color: string; size?: number; lit?: boolean }) {
  const id = `em-${rank}`;
  const stroke = { stroke: color, strokeWidth: 2.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`${rank}-Rank emblem`}>
      <defs>
        <radialGradient id={`${id}-fill`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={color} stopOpacity={lit ? 0.35 : 0.08} />
          <stop offset="100%" stopColor="#0A0E1A" stopOpacity="0.9" />
        </radialGradient>
      </defs>

      {rank === "E" && (
        <>
          <circle cx="50" cy="50" r="34" {...stroke} fill={`url(#${id}-fill)`} />
          <path d={chevron(44)} {...stroke} />
        </>
      )}
      {rank === "D" && (
        <>
          <polygon points={polygon(6, 36)} {...stroke} fill={`url(#${id}-fill)`} />
          <path d={chevron(40)} {...stroke} />
          <path d={chevron(52)} {...stroke} strokeOpacity={0.5} />
        </>
      )}
      {rank === "C" && (
        <>
          <polygon points={polygon(6, 38)} {...stroke} fill={`url(#${id}-fill)`} />
          <polygon points={polygon(6, 28)} {...stroke} strokeOpacity={0.45} />
          <path d={chevron(36)} {...stroke} />
          <path d={chevron(47)} {...stroke} />
          <path d={chevron(58)} {...stroke} strokeOpacity={0.5} />
        </>
      )}
      {rank === "B" && (
        <>
          <polygon points={polygon(8, 40, -67.5)} {...stroke} fill={`url(#${id}-fill)`} />
          <polygon points={polygon(4, 26)} {...stroke} strokeOpacity={0.55} />
          <path d={chevron(34, 16)} {...stroke} />
          <path d={chevron(45, 16)} {...stroke} />
          <path d={chevron(56, 16)} {...stroke} />
          <path d="M14,50 L22,50 M78,50 L86,50" {...stroke} />
        </>
      )}
      {rank === "A" && (
        <>
          <path d="M50,8 L84,20 L80,56 Q74,80 50,92 Q26,80 20,56 L16,20 Z" {...stroke} fill={`url(#${id}-fill)`} />
          <polygon points={star(5, 20, 8.5)} {...stroke} transform="translate(0 2)" />
          <path d="M30,70 Q50,80 70,70" {...stroke} strokeOpacity={0.5} />
        </>
      )}
      {rank === "S" && (
        <>
          <circle cx="50" cy="50" r="44" {...stroke} strokeOpacity={0.35} strokeDasharray="3 5" />
          <polygon points={star(8, 40, 26)} {...stroke} fill={`url(#${id}-fill)`} />
          <path d="M33,58 L33,40 L41,48 L50,34 L59,48 L67,40 L67,58 Z" {...stroke} />
          <path d="M33,64 L67,64" {...stroke} />
        </>
      )}
    </svg>
  );
}
