import type { ReactNode } from "react";

interface IconProps { size?: number; className?: string; }

function Glyph({ children, size = 20, className }: IconProps & { children: ReactNode }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

export const IconArrowRight = (props: IconProps) => <Glyph {...props}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></Glyph>;
export const IconSearch = (props: IconProps) => <Glyph {...props}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Glyph>;
export const IconCheck = (props: IconProps) => <Glyph {...props}><path d="m5 12.5 4.5 4.5L19 7.5" /></Glyph>;
export const IconClose = (props: IconProps) => <Glyph {...props}><path d="M6 6l12 12" /><path d="M18 6 6 18" /></Glyph>;
export const IconMenu = (props: IconProps) => <Glyph {...props}><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></Glyph>;
export const IconCompare = (props: IconProps) => <Glyph {...props}><rect x="3" y="5" width="7" height="14" rx="1.5" /><rect x="14" y="5" width="7" height="14" rx="1.5" /><path d="M10 10h4" /><path d="M10 14h4" /></Glyph>;
export const IconClipboard = (props: IconProps) => <Glyph {...props}><rect x="6" y="4" width="12" height="16" rx="2" /><path d="M9 4.5h6v2H9z" /><path d="M9 10h6" /><path d="M9 14h4" /></Glyph>;
export const IconShield = (props: IconProps) => <Glyph {...props}><path d="M12 3.5 19 6v5.5c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6z" /><path d="m8.8 12 2.2 2.2 4.2-4.4" /></Glyph>;
export const IconGauge = (props: IconProps) => <Glyph {...props}><path d="M4.5 17a8.5 8.5 0 1 1 15 0" /><path d="m12 14 3.5-4" /><circle cx="12" cy="14" r="1.2" /></Glyph>;
export const IconSpark = (props: IconProps) => <Glyph {...props}><path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18l-1.8-5.4-5.7-1.8L10.2 9z" /><path d="M18.5 16.5 19 18l1.5.5-1.5.5-.5 1.5-.5-1.5L16.5 18l1.5-.5z" /></Glyph>;
export const IconChevronDown = (props: IconProps) => <Glyph {...props}><path d="m6 9 6 6 6-6" /></Glyph>;
export const IconRefresh = (props: IconProps) => <Glyph {...props}><path d="M4 12a8 8 0 0 1 13.6-5.7L20 8.5" /><path d="M20 4.5v4h-4" /><path d="M20 12a8 8 0 0 1-13.6 5.7L4 15.5" /><path d="M4 19.5v-4h4" /></Glyph>;
