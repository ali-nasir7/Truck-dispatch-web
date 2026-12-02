import { regions, type RegionKey } from '@/content/site';
import { MAP_HEIGHT, MAP_WIDTH, INTERSTATES, dotsPath, interstatePath, point } from '@/lib/usmap';

/** Server-rendered map geometry. Dispatch Fit animates it on the client. */
export function UsMapSvg() {
  return (
    <svg className="usmap" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} role="img" aria-label="Map of the continental United States with major interstate corridors and freight hubs">
      <path className="usmap__dots" d={dotsPath()} />
      <g>
        {Object.keys(INTERSTATES).map((name) => (
          <path key={name} className="usmap__road" d={interstatePath(name)} />
        ))}
      </g>
      {(Object.keys(regions) as RegionKey[]).map((key) => (
        <g key={key} className="usmap__region" data-region={key}>
          {regions[key].hubs.map(([city, lat, lon]) => {
            const [x, y] = point(lat, lon);
            return (
              <g key={city}>
                <circle className="usmap__hub-halo" cx={x} cy={y} r={16} />
                <circle className="usmap__hub" cx={x} cy={y} r={5}>
                  <title>{city}</title>
                </circle>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
