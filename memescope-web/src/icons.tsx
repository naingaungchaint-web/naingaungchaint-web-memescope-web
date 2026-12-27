// Small inline SVG icons, so no icon library is needed. Decorative only.
const PATHS = {
  logo: 'M4 17l5-6 4 3 7-9M15 5h5v5',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zm5-2l4.500 4.500',
  refresh: 'M20 11a8 8 0 10-2.300 5.700M20 5v6h-6',
  cap: 'M12 3a9 9 0 109 9h-9z M15 3.500a9 9 0 015.500 5.500H15z',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  drop: 'M12 3s6 6.500 6 11a6 6 0 01-12 0c0-4.500 6-11 6-11z',
  bars: 'M5 20v-8M12 20V4M19 20v-11',
  shield: 'M12 3l8 3v6c0 4.500-3.400 7.800-8 9-4.600-1.200-8-4.500-8-9V6z',
  users: 'M9 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7zm-6 9c0-3.500 2.700-6 6-6s6 2.500 6 6M16 4.500a3.500 3.500 0 010 6.500m2 3.500c1.800 1 3 3 3 5.500',
  chart: 'M4 4v16h16M8 15l3-4 3 2 5-6',
  swap: 'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',
  alert: 'M12 4l9 16H3zM12 10v4m0 3v.010',
} as const;

export type IconName = keyof typeof PATHS;

export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);
