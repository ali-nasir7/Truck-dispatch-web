import { DispatchFit } from './DispatchFit';
import { UsMapSvg } from './UsMapSvg';
import { MAP_HEIGHT, MAP_WIDTH, geo } from '@/lib/usmap';

/** Server wrapper: map geometry is computed on the server, interaction on the client. */
export function FitBlock() {
  return <DispatchFit map={<UsMapSvg />} geo={geo()} mapSize={[MAP_WIDTH, MAP_HEIGHT]} />;
}
