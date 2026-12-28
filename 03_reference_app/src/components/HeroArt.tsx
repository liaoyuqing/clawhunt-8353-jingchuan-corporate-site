export function HeroArt() {
  return (
    <svg className="hero-svg" viewBox="0 0 460 420" role="presentation" aria-hidden="true" focusable="false">
      <circle className="art-bg" cx="250" cy="205" r="170" />
      <circle className="art-ring" cx="250" cy="205" r="132" />
      <circle className="art-ring art-ring-dash" cx="250" cy="205" r="98" />
      <circle className="art-hub" cx="250" cy="205" r="42" />
      <circle className="art-dot" cx="250" cy="73" r="15" />
      <circle className="art-dot" cx="380" cy="284" r="11" />
      <circle className="art-dot" cx="120" cy="284" r="11" />
      <path className="art-spoke" d="M250 205 250 73" />
      <path className="art-spoke" d="M250 205 380 284" />
      <path className="art-spoke" d="M250 205 120 284" />
      <path className="art-arc" d="M136 118a160 160 0 0 1 228 0" />
      <circle className="art-dot-accent" cx="250" cy="205" r="16" />
      <rect className="art-card" x="24" y="318" width="176" height="72" rx="14" />
      <rect className="art-card-line" x="44" y="340" width="96" height="8" rx="4" />
      <rect className="art-card-line art-card-line-soft" x="44" y="360" width="136" height="8" rx="4" />
      <rect className="art-card" x="300" y="28" width="136" height="56" rx="14" />
      <rect className="art-card-line" x="316" y="46" width="72" height="8" rx="4" />
      <rect className="art-card-line art-card-line-soft" x="316" y="62" width="104" height="8" rx="4" />
    </svg>
  );
}
