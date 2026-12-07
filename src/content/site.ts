/*
 * Site content. {{name}} is replaced with the admin-set business name.
 * Adapted from the primary content reference (dispatch services,
 * equipment classes, onboarding process and FAQs) with company-specific claims,
 * pricing, statistics and sample testimonials removed. Edit here to change copy.
 *
 * Items marked CONFIRM should be verified by the business owner before launch.
 */

export type EquipmentKey = 'dry-van' | 'reefer' | 'flatbed' | 'power-only' | 'box-truck' | 'hotshot';
import type { ImageKey } from '@/components/ui/Picture';
export type { ImageKey };

export type Equipment = {
  name: string;
  title: string;
  spec: string;
  image: ImageKey;
  summary: string;
  description: string;
  handles: string[];
  specs: [label: string, value: string][];
};

export const hero = {
  eyebrow: 'Truck dispatch for owner-operators & fleets',
  titleLines: ['Moving your', 'business', 'forward.'],
  lede: 'Reliable truck dispatch built around your business. We help owner-operators and fleet owners simplify operations and find freight opportunities, so you can focus on driving.',
  points: ['No forced dispatch', 'Direct broker setup', 'Paperwork handled'],
};

export const about = {
  title: 'Built around the people behind the wheel.',
  body: [
    'We understand the challenges of running on the American highway. Fuel costs, broker low-balling, deadhead miles and paperwork can turn a profitable truck into an exhausting grind.',
    '{{name}} provides transparent, carrier-first truck dispatch for independent motor carriers and fleet operators. We find the freight, negotiate the rate and handle the back office, and you keep the final say on every load.',
  ],
  quote: 'Your truck doesn’t roll unless the rate makes sense.',
  pillars: [
    { title: 'Lane strategy', text: 'We plan reload options before you arrive at delivery, so the next load is lined up instead of searched for.' },
    { title: 'Driver approval', text: 'Every load is offered, never forced. You accept the rate, the lane and the schedule, or we keep looking.' },
    { title: 'Back-office freedom', text: 'Broker packets, insurance certificates, rate confirmations, invoices and BOLs are handled for you.' },
  ],
};

export const equipment: Record<EquipmentKey, Equipment> = {
  'dry-van': {
    name: 'Dry Van',
    title: 'Dry Van Dispatch',
    spec: '53′ enclosed dry van',
    image: 'dry-van',
    summary: 'High-volume general freight across the lower 48. We look for consistent backhauls that keep your deadhead miles down.',
    description: 'Dry van freight is the backbone of American trucking: retail goods, packaged food, paper and consumer products moving between distribution centers every day. We plan your loads as connected runs instead of one-off bookings, so you are not left hunting for a reload after every delivery.',
    handles: [
      'Triangular routing planned to minimize empty miles',
      'Drop-and-hook and live-load scheduling',
      'Backhaul planning before you reach the receiver',
      'Detention tracked from your check-in time',
    ],
    specs: [
      ['Payload', 'Up to about 45,000 lbs'],
      ['Capacity', 'Up to 26 standard pallets · about 3,800 cu ft'],
      ['Typical freight', 'Retail goods, packaged electronics, dry food, apparel, paper products'],
      ['Common corridors', 'Midwest ↔ Southeast, Texas Triangle, I-95 Eastern Seaboard'],
      ['Insurance brokers ask for', 'Commonly $1M auto liability + $100K cargo'],
    ],
  },
  reefer: {
    name: 'Reefer',
    title: 'Reefer Dispatch',
    spec: '53′ temperature-controlled reefer',
    image: 'reefer',
    summary: 'Temperature-controlled freight (produce, meat, dairy and pharmaceuticals) booked with tight appointments and strict broker requirements in mind.',
    description: 'Reefer freight pays for precision. Pickup times, temperature settings and lumper fees all need to be confirmed before you roll. We verify temperature requirements with the broker up front, keep check-calls moving and get lumper fees pre-authorized so you are not paying out of pocket at the dock.',
    handles: [
      'Seasonal produce rate negotiation',
      'Temperature requirements verified with the broker before booking',
      'Continuous check-calls throughout the load',
      'Lumper fee pre-authorization',
    ],
    specs: [
      ['Payload', 'Up to about 43,500 lbs'],
      ['Temperature range', 'Typically −20°F to 75°F'],
      ['Typical freight', 'Fresh fruit and vegetables, beef, poultry, frozen goods, pharmaceuticals'],
      ['Common corridors', 'California Central Valley → Midwest & East Coast, Florida → Northeast, Texas corridor'],
      ['Insurance brokers ask for', '$100K+ cargo with reefer breakdown coverage'],
    ],
  },
  flatbed: {
    name: 'Flatbed & Step Deck',
    title: 'Flatbed & Step Deck Dispatch',
    spec: '48′ / 53′ flatbed & step deck',
    image: 'flatbed',
    summary: 'Building materials, steel, machinery and oversized loads, negotiated with tarping, securement and accessorials accounted for.',
    description: 'Open-deck freight takes more work: tarps, chains, straps and sometimes permits. That work should be paid for. We negotiate tarp pay and accessorials into the rate confirmation up front and focus on freight from steel, construction and machinery shippers that keeps flatbeds busy.',
    handles: [
      'Tarp pay negotiated into the rate confirmation',
      'Step deck, lowboy and standard 48′/53′ flatbed support',
      'Securement and dimension requirements reviewed before you accept',
      'Oversize details confirmed with the broker before booking',
    ],
    specs: [
      ['Payload', 'Up to about 48,000 lbs'],
      ['Deck', 'Open deck, side-loadable; step deck carries taller freight (up to about 10′ 2″)'],
      ['Typical freight', 'Structural steel, lumber, machinery, HVAC units, concrete pipe'],
      ['Common corridors', 'Rust Belt, Gulf Coast industrial, Pacific Northwest timber routes'],
      ['Insurance brokers ask for', '$100K–$250K cargo depending on freight value'],
    ],
  },
  'power-only': {
    name: 'Power Only',
    title: 'Power Only Dispatch',
    spec: 'Tractor only (bobtail)',
    image: 'power-only',
    summary: 'Keep your tractor earning without trailer overhead. We match your truck with pre-loaded trailers and drop-and-hook freight.',
    description: 'Power only lets you run without the cost of owning or leasing a trailer. You hook to a shipper-, broker- or carrier-owned trailer and deliver it. We look for drop-and-hook freight with quick turnarounds and take care of the trailer interchange paperwork.',
    handles: [
      'No trailer maintenance or lease costs',
      'Drop-and-hook freight with shipper and broker trailers',
      'Trailer interchange agreements handled',
      'Quick-turn regional and hub-to-hub runs',
    ],
    specs: [
      ['Gross weight', 'Up to 80,000 lbs GVW, depending on the trailer'],
      ['Pulls', '53′ dry vans, reefers, containers and specialty chassis'],
      ['Typical freight', 'Pre-loaded trailers, port intermodal drayage, disaster-response trailers'],
      ['Common corridors', 'Regional hub-to-hub, dedicated distribution centers'],
      ['Insurance brokers ask for', 'Trailer interchange coverage plus $1M auto liability'],
    ],
  },
  'box-truck': {
    name: 'Box Truck',
    title: 'Box Truck Dispatch',
    spec: '26′ straight truck, CDL or non-CDL',
    image: 'docks',
    summary: 'Dedicated dispatch for 26-foot straight trucks: dense metro freight, expedited runs and final-mile commercial deliveries.',
    description: 'Box trucks win on agility: metro deliveries, final-mile commercial freight and expedited runs that big rigs cannot do efficiently. We look for freight that fits your truck’s weight, dimensions and liftgate, and we negotiate liftgate and pallet-jack accessorials.',
    handles: [
      'Liftgate and pallet-jack accessorials negotiated',
      'Expedited and overnight freight',
      'Dock-high and ground-level deliveries',
      'Loads matched to CDL and non-CDL weight classes',
    ],
    specs: [
      ['Payload', 'About 10,000–12,000 lbs'],
      ['Capacity', 'About 1,700 cu ft · typically 12 standard pallets'],
      ['Typical freight', 'Final-mile commercial, furniture, medical supplies, auto parts'],
      ['Typical range', 'Regional runs, commonly within 300–600 miles'],
      ['Insurance brokers ask for', 'Commonly $1M auto liability + $100K cargo'],
    ],
  },
  hotshot: {
    name: 'Hotshot',
    title: 'Hotshot Dispatch',
    spec: 'Class 3–5 dually + 40′ gooseneck',
    image: 'hotshot',
    summary: 'Time-sensitive loads for dually pickups and gooseneck trailers: oilfield, agricultural, auto and industrial freight.',
    description: 'Hotshot is not a small dry van. It is partial loads, weight limits and urgent deliveries where speed matters. We book loads that fit your truck and trailer ratings, stack partials where it makes sense and look for time-critical freight.',
    handles: [
      'Oil and gas equipment freight in TX, OK, NM and ND',
      'Partial and LTL load stacking',
      'Expedited, time-critical deliveries',
      'Weight and deck limits checked before booking',
    ],
    specs: [
      ['Payload', 'About 16,500–20,000 lbs'],
      ['Deck', '40′ gooseneck with dovetail and ramps'],
      ['Typical freight', 'Oilfield pipe, compact tractors, construction components, rush cargo'],
      ['Common corridors', 'Permian Basin (TX/NM), Bakken (ND), Midwest manufacturing hubs'],
      ['Insurance brokers ask for', 'Per broker requirements; ask us what your loads need'],
    ],
  },
};

export const equipmentKeys = Object.keys(equipment) as EquipmentKey[];

export type IconName = 'hand' | 'trend' | 'headset' | 'file' | 'bolt' | 'clock';

export const values: { icon: IconName; title: string; text: string }[] = [
  { icon: 'hand', title: 'No forced dispatch', text: 'You are the boss of your truck. If you don’t like a rate, destination or schedule, we look for another load. You have complete autonomy.' },
  { icon: 'trend', title: 'Rate negotiation', text: 'We don’t settle for posted load-board rates. We use lane trends, broker reputation and freight urgency to push for the best rate per mile.' },
  { icon: 'headset', title: 'A dedicated dispatcher', text: 'You work with a dispatcher who learns your driving habits, home-time needs and preferred lanes. No call-queue roulette.' },
  { icon: 'file', title: 'Paperwork handled', text: 'Broker setup packets, certificate of insurance requests, rate confirmations, invoicing and BOL processing, so you can focus on driving.' },
  { icon: 'bolt', title: 'Factoring & fast pay support', text: 'We send clean rate confirmations and signed BOLs to your factoring company promptly, so paperwork never holds up your money.' },
  { icon: 'clock', title: 'Detention & layover recovery', text: 'Shippers and receivers holding you up? We pursue the detention, layover and TONU (truck order not used) pay you are owed from brokers.' },
];

export const included = [
  'Load searching & booking',
  'Rate negotiation on every load',
  'Broker setup packets',
  'Certificate of insurance requests',
  'Rate confirmation review',
  'Invoicing & BOL processing',
  'Factoring submissions',
  'Detention, layover & TONU claims',
  'Check-calls & broker updates',
  'Lane & home-time planning',
];

export const comparison = [
  { metric: 'Finding loads', alone: 'Hours on load boards at rest stops', with: 'Your dispatcher lines up loads while you drive' },
  { metric: 'Rates', alone: 'Take what is posted', with: 'Counter-offers on every load' },
  { metric: 'Broker setup packets', alone: 'Paperwork from the cab', with: 'Handled for you' },
  { metric: 'Detention & TONU', alone: 'Often left unclaimed', with: 'Tracked and pursued' },
  { metric: 'Load approval', alone: 'You decide', with: 'You still decide, every time' },
];

export const processSteps = [
  { title: 'Submit your carrier packet', text: 'Share your MC/DOT authority, certificate of insurance, W-9 and Notice of Assignment (if you factor).' },
  { title: 'Review the dispatch agreement', text: 'We walk you through a clear dispatch agreement so you know exactly how it works before you commit.' },
  { title: 'Strategy & lane consultation', text: 'Talk directly with your dispatcher. We map out your target weekly gross, operating states, home time and equipment specs.' },
  { title: 'Hit the road', text: 'Your dispatcher sends you load options. You approve the load, pick up, deliver and get paid while we handle the back office.' },
];

export const documents = [
  { title: 'MC / DOT authority', text: 'Your active operating authority certificate.' },
  { title: 'Certificate of insurance', text: 'Brokers commonly require $1,000,000 auto liability and $100,000 cargo.' },
  { title: 'W-9 form', text: 'Signed and current.' },
  { title: 'Notice of Assignment', text: 'From your factoring company, only if you factor.' },
];

export type RegionKey = 'midwest' | 'south' | 'southeast' | 'northeast' | 'west';

export const regions: Record<RegionKey, { name: string; hubs: [city: string, lat: number, lon: number][]; text: string }> = {
  midwest: {
    name: 'Midwest Corridor',
    hubs: [['Chicago, IL', 41.88, -87.63], ['Indianapolis, IN', 39.77, -86.16], ['Columbus, OH', 39.96, -83.0], ['Detroit, MI', 42.33, -83.05]],
    text: 'The industrial heartbeat of America. Steady outbound manufacturing and automotive freight with strong reefer and dry van demand.',
  },
  south: {
    name: 'Texas & Gulf South',
    hubs: [['Dallas–Fort Worth, TX', 32.78, -96.8], ['Houston, TX', 29.76, -95.37], ['Memphis, TN', 35.15, -90.05]],
    text: 'A major distribution crossroads and petrochemical corridor, with year-round flatbed, reefer and dry van freight.',
  },
  southeast: {
    name: 'Southeast & Florida',
    hubs: [['Atlanta, GA', 33.75, -84.39], ['Jacksonville, FL', 30.33, -81.66], ['Charlotte, NC', 35.23, -80.84], ['Savannah, GA', 32.08, -81.09]],
    text: 'Port logistics and agricultural freight, with outbound produce lanes and regional hub-and-spoke distribution.',
  },
  northeast: {
    name: 'Northeast Corridor',
    hubs: [['Allentown, PA', 40.6, -75.47], ['Newark, NJ', 40.74, -74.17], ['Baltimore, MD', 39.29, -76.61], ['Harrisburg, PA', 40.27, -76.88]],
    text: 'A dense consumer corridor with heavy inbound and outbound dry van and reefer volume.',
  },
  west: {
    name: 'West Coast & Rockies',
    hubs: [['Denver, CO', 39.74, -104.99], ['Los Angeles, CA', 34.05, -118.24], ['Phoenix, AZ', 33.45, -112.07], ['Seattle, WA', 47.61, -122.33]],
    text: 'The Rocky Mountain gateway through Denver plus West Coast port and intermodal freight.',
  },
};

export type Faq = { q: string; a: string; home?: boolean };

export const faq: Record<string, Faq[]> = {
  'Getting started': [
    { q: 'What documents do I need to get started?', a: 'Getting started is quick. We need: (1) your active MC/DOT authority, (2) a certificate of insurance (brokers commonly require $1,000,000 auto liability and $100,000 cargo), (3) a signed W-9 and (4) a Notice of Assignment (NOA) from your factoring company, if you factor.', home: true },
    { q: 'Do you work with new MC authorities (under 90 days)?', a: 'Yes. Some brokers require 90 days of authority, but many brokers and load networks work directly with newly issued motor carrier authorities. We help you build a clean credit and safety history from day one.', home: true },
    { q: 'Do you work with owner-operators and fleets?', a: 'Yes. We dispatch for single-truck owner-operators as well as small and mid-size fleets. Tell us how many trucks you run and we will plan around your operation.' },
    { q: 'What equipment do you dispatch?', a: 'Dry van, reefer, flatbed and step deck, power only, 26′ box trucks (CDL and non-CDL) and hotshot rigs with gooseneck trailers.' },
  ],
  'How dispatch works': [
    { q: 'Do you ever practice forced dispatch?', a: 'Never. You have final approval on every rate confirmation. If you dislike a lane, receiver, pickup time or rate, we turn it down and look for an alternative load that matches your criteria.', home: true },
    { q: 'How do you negotiate rates?', a: 'We don’t settle for posted load-board rates. We look at lane trends, broker reputation and how urgent the freight is, then counter-offer to get the best rate per mile we can for your truck.' },
    { q: 'Will you handle broker setup and paperwork?', a: 'Yes. We manage broker setup packets, certificate of insurance requests, rate confirmations, invoicing and BOL processing so you can focus on driving.' },
    { q: 'What about detention, layover and TONU?', a: 'If a shipper or receiver delays you, we document it and pursue the detention, layover and TONU (truck order not used) compensation you are owed from the broker.' },
  ],
  'Pay & pricing': [
    { q: 'How and when do I get paid for the freight I deliver?', a: 'You are paid directly by the broker or through your factoring company. {{name}} never touches your load payments. We send the signed proof of delivery (POD/BOL) and rate confirmation to your factoring company or broker promptly, so paperwork never holds up your payment.', home: true },
    // CONFIRM: pricing model and percentage with the business owner.
    { q: 'What does dispatch cost?', a: 'Our fee is a percentage of the gross load value and depends on your equipment type and weekly volume. We will explain the fee and put it in writing before you sign anything. Contact us for a quote for your truck.', home: true },
  ],
  'Dispatch Fit': [
    { q: 'What happens after I send my Dispatch Fit profile?', a: 'Your answers go straight to our dispatch team. We review your equipment, home base, lanes and preferences, then contact you the way you asked us to. Dispatch Fit is a planning tool, not a load board: it does not show live loads or promise rates.' },
  ],
};

export const faqFlat: Faq[] = Object.values(faq).flat();
