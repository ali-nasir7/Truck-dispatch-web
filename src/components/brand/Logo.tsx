import { DEFAULT_NAME } from '@/lib/brand';
import logoSize from '../../../public/assets/brand/logo.json';

export const LOGO_SRC = '/assets/brand/logo.png';

/**
 * Site logo driven by admin settings:
 * - uploaded logo image (optionally with the business name beside it), or
 * - the official J&T Hauling 2 LLC logo (already contains the name).
 */
export function Logo({
  name = DEFAULT_NAME,
  logoUrl = '',
  showName = true,
  className = '',
}: {
  name?: string;
  logoUrl?: string;
  showName?: boolean;
  tagline?: string;
  className?: string;
}) {
  if (logoUrl) {
    return (
      <span className={`brand-logo brand-logo--custom ${className}`.trim()}>
        {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logo of unknown dimensions */}
        <img className="brand-logo__img" src={logoUrl} alt={showName ? '' : name} />
        {showName && <span className="brand-logo__name">{name}</span>}
      </span>
    );
  }
  return (
    <span className={`brand-logo brand-logo--default ${className}`.trim()}>
      {/* eslint-disable-next-line @next/next/no-img-element -- small static logo, no optimisation needed */}
      <img className="brand-logo__img" src={LOGO_SRC} width={logoSize.width} height={logoSize.height} alt={name} />
    </span>
  );
}
