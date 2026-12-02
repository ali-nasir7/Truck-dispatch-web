import { equipment, equipmentKeys, regions, type RegionKey } from './site';

/** Options for Dispatch Fit and the contact form. Single source for UI + validation. */

export const STATES = {
  AL: ['Alabama', 32.8, -86.8], AZ: ['Arizona', 34.2, -111.7], AR: ['Arkansas', 34.9, -92.4],
  CA: ['California', 37.2, -119.5], CO: ['Colorado', 39.0, -105.5], CT: ['Connecticut', 41.6, -72.7],
  DE: ['Delaware', 39.0, -75.5], FL: ['Florida', 28.6, -82.4], GA: ['Georgia', 32.7, -83.4],
  ID: ['Idaho', 44.4, -114.6], IL: ['Illinois', 40.0, -89.2], IN: ['Indiana', 39.9, -86.3],
  IA: ['Iowa', 42.1, -93.5], KS: ['Kansas', 38.5, -98.4], KY: ['Kentucky', 37.5, -85.3],
  LA: ['Louisiana', 31.1, -92.0], ME: ['Maine', 45.4, -69.2], MD: ['Maryland', 39.0, -76.8],
  MA: ['Massachusetts', 42.3, -71.8], MI: ['Michigan', 43.6, -84.7], MN: ['Minnesota', 46.3, -94.3],
  MS: ['Mississippi', 32.7, -89.7], MO: ['Missouri', 38.4, -92.5], MT: ['Montana', 47.0, -109.6],
  NE: ['Nebraska', 41.5, -99.8], NV: ['Nevada', 39.3, -116.6], NH: ['New Hampshire', 43.7, -71.6],
  NJ: ['New Jersey', 40.2, -74.7], NM: ['New Mexico', 34.4, -106.1], NY: ['New York', 42.9, -75.5],
  NC: ['North Carolina', 35.6, -79.4], ND: ['North Dakota', 47.5, -100.5], OH: ['Ohio', 40.3, -82.8],
  OK: ['Oklahoma', 35.6, -97.5], OR: ['Oregon', 43.9, -120.6], PA: ['Pennsylvania', 40.9, -77.8],
  RI: ['Rhode Island', 41.7, -71.5], SC: ['South Carolina', 33.9, -80.9], SD: ['South Dakota', 44.4, -100.2],
  TN: ['Tennessee', 35.9, -86.4], TX: ['Texas', 31.5, -99.3], UT: ['Utah', 39.3, -111.7],
  VT: ['Vermont', 44.1, -72.7], VA: ['Virginia', 37.5, -78.8], WA: ['Washington', 47.4, -120.5],
  WV: ['West Virginia', 38.6, -80.6], WI: ['Wisconsin', 44.6, -89.9], WY: ['Wyoming', 43.0, -107.5],
} as const satisfies Record<string, readonly [string, number, number]>;

export type StateCode = keyof typeof STATES;

const map = <K extends string>(entries: [K, string][]) => Object.fromEntries(entries) as Record<K, string>;

export const fitOptions = {
  equipment: map(equipmentKeys.map((k) => [k, equipment[k].name])),
  states: map((Object.keys(STATES) as StateCode[]).map((k) => [k, STATES[k][0]])),
  operation: { 'owner-operator': 'Owner-operator', fleet: 'Fleet' },
  fleet_size: { '2-5': '2–5 trucks', '6-15': '6–15 trucks', '16+': '16+ trucks' },
  authority: { active: 'Active MC, 90+ days', new: 'New MC, under 90 days', pending: 'Authority in progress' },
  deadhead: { '50': 'Up to 50 mi', '100': 'Up to 100 mi', '150': 'Up to 150 mi', '250': 'Up to 250 mi', any: 'Flexible' },
  run_type: { local: 'Local', regional: 'Regional', otr: 'Over the road' },
  regions: { ...map((Object.keys(regions) as RegionKey[]).map((k) => [k, regions[k].name])), anywhere: 'Anywhere in the lower 48' },
  home_time: { daily: 'Home daily', weekends: 'Home on weekends', weekly: 'Out about a week', 'two-weeks': 'Out 2+ weeks', flexible: 'Flexible' },
  prefs: { 'drop-hook': 'Prefer drop & hook', 'no-touch': 'No-touch freight only', team: 'Team drivers', weekend: 'Open to weekend runs', twic: 'TWIC / port access', hazmat: 'Hazmat endorsed' },
  contact_method: { call: 'Phone call', text: 'Text message', email: 'Email' },
  best_time: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', anytime: 'Anytime' },
} as const;

export type FitOptions = typeof fitOptions;
export type OptionGroup = keyof FitOptions;

export function label(group: OptionGroup, key: string | undefined | null): string {
  if (!key) return '';
  return (fitOptions[group] as Record<string, string>)[key] ?? '';
}

export function labels(group: OptionGroup, keys: readonly string[] | undefined): string {
  return (keys ?? []).map((k) => label(group, k)).filter(Boolean).join(', ');
}
