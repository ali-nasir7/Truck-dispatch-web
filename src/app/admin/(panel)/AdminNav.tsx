'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';

export function AdminNav() {
  const p = usePathname();
  const items = [
    { href: '/admin', label: 'Business settings', icon: 'settings' as const },
    { href: '/admin/leads', label: 'Leads', icon: 'inbox' as const },
  ];
  return (
    <nav aria-label="Admin">
      <ul className="admin-nav">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="admin-side__link" aria-current={p === i.href ? 'page' : undefined}>
              <Icon name={i.icon} />
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
