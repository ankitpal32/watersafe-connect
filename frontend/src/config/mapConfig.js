export const MAP_CONFIG = {
  // Approximate regional viewport for Nadia district, West Bengal (pilot research focus).
  // This is only an initial camera position, NOT a tested water source or official boundary.
  defaultCenter: [23.471, 88.556],
  defaultZoom: 10,
  minZoom: 6,
  maxZoom: 18,
  tileUrl:
    import.meta.env.VITE_MAP_TILE_URL ||
    'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  tileAttribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
  reportMapIssueUrl: 'https://www.openstreetmap.org/fixthemap',
};
