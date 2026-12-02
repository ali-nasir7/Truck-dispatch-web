/**
 * Original dot-matrix map of the contiguous United States using an Albers
 * equal-area conic projection, plus projected hubs and interstate corridors.
 * Pure geometry with no external map data or libraries. Computed once per process.
 */
import { regions, type RegionKey } from '@/content/site';
import { STATES, type StateCode } from '@/content/fit-options';

export const MAP_WIDTH = 1000;

/** Simplified lower-48 outline (lon, lat), clockwise from the Pacific Northwest. */
const OUTLINE: [number, number][] = [
  [-124.7, 48.4], [-123.0, 49.0], [-95.2, 49.0], [-95.2, 49.4], [-94.6, 48.7], [-92.0, 48.4],
  [-89.5, 48.0], [-92.1, 46.8], [-90.5, 46.6], [-87.6, 46.5], [-84.5, 46.5], [-83.6, 46.1],
  [-83.4, 45.2], [-83.3, 44.3], [-82.5, 43.9], [-82.4, 43.0], [-83.0, 42.3], [-83.4, 41.7],
  [-82.0, 41.5], [-80.5, 42.0], [-79.0, 42.8], [-79.0, 43.3], [-76.2, 43.5], [-76.3, 44.2],
  [-75.0, 44.9], [-71.5, 45.0], [-70.0, 46.7], [-69.2, 47.4], [-68.2, 47.3], [-67.8, 47.1],
  [-67.8, 45.7], [-67.0, 44.9], [-68.5, 44.2], [-70.2, 43.6], [-70.7, 42.6], [-70.0, 41.8],
  [-70.5, 41.5], [-71.8, 41.3], [-73.6, 40.9], [-74.0, 40.6], [-74.0, 39.8], [-74.9, 38.9],
  [-75.1, 38.4], [-75.9, 37.2], [-76.0, 36.9], [-75.6, 35.2], [-76.5, 34.7], [-77.9, 33.9],
  [-79.2, 33.2], [-80.8, 32.1], [-81.4, 30.7], [-81.0, 29.2], [-80.5, 28.0], [-80.0, 26.7],
  [-80.2, 25.7], [-80.9, 25.1], [-81.8, 26.6], [-82.7, 27.8], [-82.8, 29.0], [-83.7, 29.9],
  [-84.4, 30.0], [-85.4, 29.7], [-86.5, 30.4], [-88.1, 30.4], [-89.6, 30.2], [-89.4, 29.0],
  [-90.2, 29.1], [-91.5, 29.5], [-93.8, 29.7], [-94.8, 29.3], [-96.6, 28.3], [-97.4, 27.4],
  [-97.2, 25.9], [-99.1, 26.4], [-100.3, 28.2], [-101.4, 29.8], [-102.4, 29.8], [-103.2, 29.0],
  [-104.5, 29.6], [-106.5, 31.8], [-108.2, 31.8], [-108.2, 31.3], [-111.1, 31.3], [-114.8, 32.5],
  [-117.1, 32.5], [-117.3, 33.2], [-118.5, 34.0], [-119.6, 34.4], [-120.6, 34.6], [-121.9, 36.6],
  [-122.5, 37.5], [-123.0, 38.0], [-123.7, 39.0], [-124.4, 40.4], [-124.2, 41.8], [-124.5, 42.8],
  [-124.0, 44.6], [-123.9, 46.2],
];

/** Lake Michigan, carved out of the outline. */
const HOLES: [number, number][][] = [[
  [-87.6, 41.7], [-87.8, 42.5], [-87.9, 43.6], [-87.5, 44.5], [-87.0, 45.4], [-86.0, 45.9],
  [-85.0, 45.8], [-85.6, 44.8], [-86.4, 43.6], [-86.4, 42.3], [-87.0, 41.7],
]];

/** Approximate interstate corridors through real waypoint cities (lat, lon). */
export const INTERSTATES: Record<string, [number, number][]> = {
  'I-80': [[37.77, -122.42], [39.53, -119.81], [40.76, -111.89], [41.14, -104.82], [41.26, -95.93], [41.59, -93.62], [41.55, -87.6], [41.65, -83.54], [41.2, -80.6], [40.9, -77.0], [40.74, -74.17]],
  'I-40': [[34.9, -117.02], [35.2, -111.65], [35.08, -106.65], [35.22, -101.83], [35.47, -97.52], [34.75, -92.29], [35.15, -90.05], [36.16, -86.78], [35.96, -83.92], [36.07, -79.79], [35.78, -78.64], [34.23, -77.94]],
  'I-10': [[34.05, -118.24], [33.45, -112.07], [32.22, -110.97], [31.76, -106.49], [30.9, -102.0], [29.42, -98.49], [29.76, -95.37], [30.45, -91.19], [30.2, -89.6], [30.69, -88.04], [30.44, -84.28], [30.33, -81.66]],
  'I-95': [[25.76, -80.19], [27.5, -80.4], [30.33, -81.66], [32.08, -81.09], [34.2, -79.76], [37.54, -77.44], [39.29, -76.61], [39.95, -75.17], [40.74, -74.17], [41.31, -72.92], [42.36, -71.06], [43.66, -70.26], [45.0, -68.7]],
  'I-75': [[26.1, -80.4], [27.95, -82.46], [29.65, -82.32], [33.75, -84.39], [35.05, -85.31], [35.96, -83.92], [38.04, -84.5], [39.1, -84.51], [41.65, -83.54], [42.33, -83.05], [43.6, -84.2], [46.5, -84.35]],
};

const RAD = Math.PI / 180;
const N = (Math.sin(29.5 * RAD) + Math.sin(45.5 * RAD)) / 2;
const C = Math.cos(29.5 * RAD) ** 2 + 2 * N * Math.sin(29.5 * RAD);
const RHO0 = Math.sqrt(C - 2 * N * Math.sin(37.5 * RAD)) / N;

function albers(lat: number, lon: number): [number, number] {
  const rho = Math.sqrt(C - 2 * N * Math.sin(lat * RAD)) / N;
  const theta = N * (lon * RAD - -96 * RAD);
  return [rho * Math.sin(theta), RHO0 - rho * Math.cos(theta)];
}

const frame = (() => {
  const pts = OUTLINE.map(([lon, lat]) => albers(lat, lon));
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxY = Math.max(...ys);
  const scale = (MAP_WIDTH - 40) / (Math.max(...xs) - minX);
  const height = Math.ceil((maxY - Math.min(...ys)) * scale) + 40;
  return { minX, maxY, scale, height };
})();

export const MAP_HEIGHT = frame.height;

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Projects lat/lon into SVG viewBox coordinates. */
export function point(lat: number, lon: number): [number, number] {
  const [x, y] = albers(lat, lon);
  return [r1((x - frame.minX) * frame.scale + 20), r1((frame.maxY - y) * frame.scale + 20)];
}

function inside(x: number, y: number, poly: [number, number][]): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!;
    const [xj, yj] = poly[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-9) + xi) hit = !hit;
  }
  return hit;
}

let dotsCache: string | null = null;

/** One SVG path of round-capped zero-length strokes: one per dot. */
export function dotsPath(spacing = 13): string {
  if (dotsCache) return dotsCache;
  const outline = OUTLINE.map(([lon, lat]) => point(lat, lon));
  const holes = HOLES.map((h) => h.map(([lon, lat]) => point(lat, lon)));
  let d = '';
  for (let y = spacing / 2; y < MAP_HEIGHT; y += spacing) {
    for (let x = spacing / 2; x < MAP_WIDTH; x += spacing) {
      if (!inside(x, y, outline) || holes.some((h) => inside(x, y, h))) continue;
      d += `M${r1(x)} ${r1(y)}h0`;
    }
  }
  return (dotsCache = d);
}

/** Smooth Catmull-Rom → cubic Bézier path through an interstate's waypoints. */
export function interstatePath(name: string): string {
  const pts = (INTERSTATES[name] ?? []).map(([lat, lon]) => point(lat, lon));
  if (!pts.length) return '';
  let d = `M${pts[0]![0]} ${pts[0]![1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[Math.min(pts.length - 1, i + 2)]!;
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** Projected state centres and region centroids for client-side route drawing. */
export function geo(): { states: Record<StateCode, [number, number]>; regions: Record<RegionKey, [number, number]> } {
  const states = {} as Record<StateCode, [number, number]>;
  for (const code of Object.keys(STATES) as StateCode[]) {
    const [, lat, lon] = STATES[code];
    states[code] = point(lat, lon);
  }
  const centres = {} as Record<RegionKey, [number, number]>;
  for (const key of Object.keys(regions) as RegionKey[]) {
    const pts = regions[key].hubs.map(([, lat, lon]) => point(lat, lon));
    centres[key] = [r1(pts.reduce((s, p) => s + p[0], 0) / pts.length), r1(pts.reduce((s, p) => s + p[1], 0) / pts.length)];
  }
  return { states, regions: centres };
}
