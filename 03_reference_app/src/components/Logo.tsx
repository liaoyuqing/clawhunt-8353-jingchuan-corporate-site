export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect className="logo-mark-bg" x="1" y="1" width="38" height="38" rx="11" />
      <circle className="logo-mark-ring" cx="20" cy="20" r="12.2" />
      <circle className="logo-mark-dot" cx="20" cy="20" r="3.6" />
      <circle className="logo-mark-dot" cx="20" cy="10.8" r="2.2" />
      <circle className="logo-mark-dot" cx="27.9" cy="24.6" r="2.2" />
      <circle className="logo-mark-dot" cx="12.1" cy="24.6" r="2.2" />
      <path className="logo-mark-arc" d="M7.5 11.5a14 14 0 0 1 25 0" />
    </svg>
  );
}
