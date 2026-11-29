import Svg, { Circle, Path, Rect } from 'react-native-svg';

// Linien-Icons wie auf der Website (24er Raster, 2 px Strich)
type P = { size?: number; color: string; filled?: boolean };
const base = (size: number, color: string) => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
});

export const IconPin = ({ size = 16, color }: P) => (
  <Svg {...base(size, color)}><Path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><Circle cx="12" cy="10" r="3" /></Svg>
);
export const IconCal = ({ size = 16, color }: P) => (
  <Svg {...base(size, color)}><Rect x="3" y="4" width="18" height="18" rx="2" /><Path d="M16 2v4M8 2v4M3 10h18" /></Svg>
);
export const IconClock = ({ size = 16, color }: P) => (
  <Svg {...base(size, color)}><Circle cx="12" cy="12" r="10" /><Path d="M12 6v6l4 2" /></Svg>
);
export const IconEuro = ({ size = 16, color }: P) => (
  <Svg {...base(size, color)}><Path d="M4 10h12M4 14h9M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2" /></Svg>
);
export const IconSun = ({ size = 16, color }: P) => (
  <Svg {...base(size, color)}><Circle cx="12" cy="12" r="4" /><Path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Svg>
);
export const IconHeart = ({ size = 22, color, filled }: P) => (
  <Svg {...base(size, color)} fill={filled ? color : 'none'}>
    <Path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />
  </Svg>
);
export const IconToday = ({ size = 24, color }: P) => (
  <Svg {...base(size, color)}><Rect x="3" y="4" width="18" height="18" rx="2" /><Path d="M16 2v4M8 2v4M3 10h18" /><Path d="M8 15h3v3H8z" /></Svg>
);
export const IconCompass = ({ size = 24, color }: P) => (
  <Svg {...base(size, color)}><Circle cx="12" cy="12" r="10" /><Path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z" /></Svg>
);
export const IconMap = ({ size = 24, color }: P) => (
  <Svg {...base(size, color)}><Path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" /><Path d="M9 4v13.5M15 6.5V20" /></Svg>
);
export const IconBack = ({ size = 22, color }: P) => (
  <Svg {...base(size, color)}><Path d="m15 18-6-6 6-6" /></Svg>
);
export const IconShare = ({ size = 20, color }: P) => (
  <Svg {...base(size, color)}><Path d="M12 3v13M7 8l5-5 5 5" /><Path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></Svg>
);
export const IconRoute = ({ size = 20, color }: P) => (
  <Svg {...base(size, color)}><Circle cx="6" cy="19" r="2" /><Circle cx="18" cy="5" r="2" /><Path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16" /></Svg>
);
export const IconInfo = ({ size = 22, color }: P) => (
  <Svg {...base(size, color)}><Circle cx="12" cy="12" r="10" /><Path d="M12 16v-4M12 8h.01" /></Svg>
);
export const IconExternal = ({ size = 18, color }: P) => (
  <Svg {...base(size, color)}><Path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></Svg>
);
