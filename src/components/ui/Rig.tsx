import type { EquipmentKey } from '@/content/site';

/** Original side-view line illustrations of each equipment class. */

function Wheel({ x, r = 9 }: { x: number; r?: number }) {
  return (
    <g className="rig__wheel">
      <circle cx={x} cy={80} r={r} />
      <circle cx={x} cy={80} r={Math.round((r / 3) * 10) / 10} />
    </g>
  );
}

/** Conventional sleeper tractor, nose to the right. */
function Tractor() {
  return (
    <g>
      <path d="M160 74H250" />
      <path d="M166 74V38q0-4 4-4h8" />
      <path d="M178 74V36q0-6 6-6h28l6 16h20q8 0 10 8v20" />
      <path d="M194 36h16l4 10h-20z" />
      <path d="M174 20v40" />
      <path d="M213 63h12v8h-12z" />
      <path className="rig__accent" d="M244 57h5" />
      <Wheel x={184} />
      <Wheel x={204} />
      <Wheel x={238} />
    </g>
  );
}

function TrailerWheels() {
  return (
    <>
      <Wheel x={30} />
      <Wheel x={50} />
      <path d="M136 70v10M132 80h8" />
    </>
  );
}

function VanBox() {
  return (
    <>
      <path d="M8 14h158v56H8z" />
      <path className="rig__ribs" d="M28 14v56M48 14v56M68 14v56M88 14v56M108 14v56M128 14v56M148 14v56" />
    </>
  );
}

const bodies: Record<EquipmentKey, React.ReactNode> = {
  'dry-van': (
    <>
      <VanBox />
      <path className="rig__accent" d="M8 64h158" />
      <TrailerWheels />
      <Tractor />
    </>
  ),
  reefer: (
    <>
      <VanBox />
      <path d="M166 18h8v26h-8z" />
      <path className="rig__ribs" d="M168 24h4M168 30h4M168 36h4" />
      <path className="rig__accent" d="M36 30v16M29 34l14 8M43 34l-14 8" />
      <TrailerWheels />
      <Tractor />
    </>
  ),
  flatbed: (
    <>
      <path d="M8 62h158v8H8z" />
      <path d="M158 38h8v24h-8z" />
      <path d="M22 44h64v18H22z" />
      <path className="rig__ribs" d="M22 50h64M22 56h64" />
      <circle cx={120} cy={49} r={13} />
      <circle cx={120} cy={49} r={5} />
      <path className="rig__accent" d="M40 42v20M70 42v20M120 34v28" />
      <TrailerWheels />
      <Tractor />
    </>
  ),
  'power-only': (
    <>
      <path className="rig__ghost" d="M8 14h158v56H8z" />
      <circle className="rig__ghost" cx={30} cy={80} r={9} />
      <circle className="rig__ghost" cx={50} cy={80} r={9} />
      <path className="rig__accent" d="M156 74h14" />
      <circle className="rig__accent" cx={172} cy={72} r={2.5} />
      <Tractor />
    </>
  ),
  'box-truck': (
    <>
      <path d="M34 16h150v58H34z" />
      <path className="rig__ribs" d="M54 16v58M74 16v58M94 16v58M114 16v58M134 16v58M154 16v58" />
      <path d="M184 74V36q0-6 6-6h26l8 18h12q8 0 10 8v18" />
      <path d="M198 36h16l5 12h-21z" />
      <path d="M30 74h220" />
      <path className="rig__accent" d="M34 74v8M20 82h14" />
      <path className="rig__accent" d="M244 58h5" />
      <Wheel x={72} />
      <Wheel x={92} />
      <Wheel x={232} />
    </>
  ),
  hotshot: (
    <>
      <path d="M10 62h138v6H10z" />
      <path d="M10 68l-6 6" />
      <path d="M148 68V46h36v10" />
      <path d="M24 50h108v12H24z" />
      <path className="rig__ribs" d="M24 54h108M24 58h108" />
      <path className="rig__accent" d="M48 46v16M100 46v16" />
      <path d="M164 70V52h34" />
      <path d="M198 70V40q0-6 6-6h20l10 14h12q6 0 6 8v14" />
      <path d="M206 40h16l7 8h-23z" />
      <path d="M160 70h92" />
      <path className="rig__accent" d="M246 58h5" />
      <Wheel x={36} r={8} />
      <Wheel x={56} r={8} />
      <Wheel x={178} />
      <Wheel x={236} />
    </>
  ),
};

export function Rig({ type, animated = false, className = '' }: { type: EquipmentKey; animated?: boolean; className?: string }) {
  return (
    <svg className={`rig rig--${type}${animated ? ' rig--animated' : ''} ${className}`.trim()} viewBox="0 0 260 96" aria-hidden="true" focusable="false">
      <path className="rig__road" d="M0 91H260" />
      <g className="rig__body">{bodies[type]}</g>
    </svg>
  );
}
