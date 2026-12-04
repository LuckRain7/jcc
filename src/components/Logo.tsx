// 倾斜的小写 jcc 文字标，与 favicon (src/app/icon.svg) 保持一致。
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <text
        x="32"
        y="32"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
        fontSize="30"
        fontWeight="800"
        letterSpacing="-1.5"
        fill="currentColor"
        transform="rotate(-12 32 32)"
      >
        jcc
      </text>
    </svg>
  );
}