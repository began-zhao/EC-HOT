// 站点的字标和圆环标记：页面用 Wordmark 画站名（size 是高度，单位像素），RingMark 是小标记，转起来就是加载动画。
// 这里用站名排字；有自己的 Logo 时，把 Wordmark 换成你的 SVG（保持同样的参数）。
import { SITE } from "../site.ts";

export function Wordmark({ size = 24, className = "", title = SITE.name }: { size?: number; className?: string; title?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-[0.22em] font-black leading-none select-none ${className}`}
      style={{ fontSize: Math.round(size * 0.88) }}
      aria-label={title}
      role="img"
    >
      <span
        aria-hidden="true"
        className="inline-flex items-center justify-center rounded-mark bg-accent px-[0.28em] py-[0.14em] text-[0.84em] tracking-[0.02em] text-accent-contrast"
      >
        EC
      </span>
      <span aria-hidden="true" className="tracking-[-0.02em] text-ink">
        HOT
      </span>
      <span aria-hidden="true" className="-ml-[0.12em] -mt-[0.52em] inline-block size-[0.22em] rounded-full bg-hot" />
    </span>
  );
}

/** A ring with a dot; spinning, it is the loader. */
export function RingMark({ className = "", spinning = false }: { className?: string; spinning?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <g style={spinning ? { transformOrigin: "12px 12px", animation: "spin-slow 1.1s linear infinite" } : undefined}>
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="42 15" />
      </g>
      <circle cx="12" cy="12" r="2.6" fill="currentColor" />
    </svg>
  );
}
