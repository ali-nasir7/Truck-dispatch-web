/** Phone string → tel: link (US numbers get +1). */
export function telHref(phone: string): string {
  const withoutExt = phone.replace(/(?:ext\.?|x)\s*\d+$/i, '');
  let digits = withoutExt.replace(/[^\d+]/g, '');
  if (digits && !digits.startsWith('+') && digits.length === 10) digits = '+1' + digits;
  return `tel:${digits}`;
}

export const pad2 = (n: number) => String(n).padStart(2, '0');
