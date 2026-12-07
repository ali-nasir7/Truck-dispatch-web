import { DispatchFit } from './DispatchFit';
import { UsMapSvg } from './UsMapSvg';
import { MAP_HEIGHT, MAP_WIDTH, geo } from '@/lib/usmap';
import { getSettings } from '@/lib/settings';

/** Server wrapper: map geometry is computed on the server, interaction on the client. */
export async function FitBlock() {
  const { business_name } = await getSettings();
  return <DispatchFit name={business_name} map={<UsMapSvg />} geo={geo()} mapSize={[MAP_WIDTH, MAP_HEIGHT]} />;
}
