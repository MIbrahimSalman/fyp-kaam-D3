// A few line icons drawn inline, so the dashboard needs no icon package and works offline.
import type { ReactNode } from "react";

const Svg = ({ children, size = 18 }: { children: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

type P = { size?: number };

export const IconPlay = (p: P) => <Svg {...p}><polygon points="6 4 20 12 6 20 6 4" /></Svg>;
export const IconPause = (p: P) => <Svg {...p}><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></Svg>;
export const IconStop = (p: P) => <Svg {...p}><rect x="5" y="5" width="14" height="14" rx="2" /></Svg>;
export const IconCar = (p: P) => <Svg {...p}><path d="M5 17h14M5 17v-5l2-5h10l2 5v5M5 17v2M19 17v2" /><circle cx="8" cy="14" r="1" /><circle cx="16" cy="14" r="1" /></Svg>;
export const IconQueue = (p: P) => <Svg {...p}><rect x="3" y="9" width="5" height="6" rx="1" /><rect x="10" y="9" width="5" height="6" rx="1" /><rect x="17" y="9" width="4" height="6" rx="1" /></Svg>;
export const IconGauge = (p: P) => <Svg {...p}><path d="M4 18a8 8 0 1 1 16 0" /><path d="M12 18l4-6" /></Svg>;
export const IconClock = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>;
export const IconFlag = (p: P) => <Svg {...p}><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></Svg>;
export const IconShield = (p: P) => <Svg {...p}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></Svg>;
export const IconCross = (p: P) => <Svg {...p}><path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z" /></Svg>;
export const IconBlock = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M6 12h12" /></Svg>;
export const IconTarget = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></Svg>;
export const IconPlus = (p: P) => <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>;
export const IconMinus = (p: P) => <Svg {...p}><path d="M5 12h14" /></Svg>;
export const IconExpand = (p: P) => <Svg {...p}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></Svg>;
export const IconSun = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" /></Svg>;
export const IconMoon = (p: P) => <Svg {...p}><path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z" /></Svg>;
export const IconSpark = (p: P) => <Svg {...p}><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" /></Svg>;
export const IconPin = (p: P) => <Svg {...p}><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></Svg>;
export const IconReset = (p: P) => <Svg {...p}><path d="M4 4v6h6" /><path d="M5 15a8 8 0 1 0 2-8L4 10" /></Svg>;
