import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Cta, JsonLd, PageHero, Process } from '@/components/site/Sections';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { Rig } from '@/components/ui/Rig';
import { equipment, equipmentKeys, included, type EquipmentKey } from '@/content/site';
import { pageMeta, SITE_URL } from '@/lib/seo/site';
import { getSettings } from '@/lib/settings';

export const dynamicParams = false;

export function generateStaticParams() {
  return equipmentKeys.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const eq = equipment[slug as EquipmentKey];
  if (!eq) return {};
  return pageMeta({ title: `${eq.title} | J&T Hauling 2 LLC`, description: eq.summary, path: `/services/${slug}`, image: eq.image });
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const key = slug as EquipmentKey;
  const eq = equipment[key];
  if (!eq) notFound();
  const settings = await getSettings();
  const others = equipmentKeys.filter((k) => k !== key).slice(0, 3);

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: eq.title,
            serviceType: 'Truck dispatch',
            description: eq.description,
            areaServed: { '@type': 'Country', name: 'United States' },
            provider: { '@type': 'Organization', name: 'J&T Hauling 2 LLC', url: `${SITE_URL}/` },
            url: `${SITE_URL}/services/${key}`,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Services', item: `${SITE_URL}/services` },
              { '@type': 'ListItem', position: 3, name: eq.name, item: `${SITE_URL}/services/${key}` },
            ],
          },
        ]}
      />
      <PageHero
        image={eq.image}
        label={eq.spec}
        title={eq.title}
        lede={eq.summary}
        crumbs={[{ href: '/', label: 'Home' }, { href: '/services', label: 'Services' }, { label: eq.name }]}
      />

      <section className="section section--cream">
        <div className="container-x svc-detail__grid">
          <div style={{ display: 'grid', gap: '1.75rem', alignContent: 'start' }}>
            <p className="label label--rust" data-reveal="">How we dispatch {eq.name.toLowerCase()}</p>
            <p className="svc-detail__lead" data-reveal="">{eq.description}</p>
            <div data-reveal="">
              <h2 className="display display--md" style={{ color: 'var(--color-petrol)', marginBottom: '1rem' }}>What we handle</h2>
              <ul className="checklist">
                {eq.handles.map((h) => (
                  <li key={h}><Icon name="check" />{h}</li>
                ))}
              </ul>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem 1.5rem', alignItems: 'center' }} data-reveal="">
              <Link className="btn btn--signal btn--lg" href={`/dispatch-fit?equipment=${key}`}>
                <span>Put this rig to work</span>
                <Icon name="arrow" />
              </Link>
              <Link className="link-arrow" href="/contact"><span>Ask a question</span><Icon name="arrow" /></Link>
            </div>
          </div>
          <aside className="spec-sheet" data-reveal="" style={{ alignSelf: 'start' }}>
            <div className="spec-panel__visual">
              <p className="spec-panel__class mono">Spec sheet · {eq.spec}</p>
              <div className="spec-panel__rig"><Rig type={key} animated /></div>
            </div>
            <div className="spec-panel__data">
              <dl className="spec-list">
                {eq.specs.map(([k, v]) => (
                  <div className="spec-list__row" key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
              <p style={{ fontSize: '.85rem', color: 'rgb(14 34 41 / .6)' }}>Figures are industry-typical and vary by truck, trailer and broker requirements.</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section section--ink">
        <div className="container-x">
          <header className="section-head section-head--split">
            <div>
              <p className="label label--signal" data-reveal="">Also included</p>
              <h2 className="display display--xl" data-reveal="">The back office, <em className="serif">handled.</em></h2>
            </div>
            <figure className="svc-feature__media" data-reveal="clip" style={{ margin: 0 }}>
              <Picture img="driver-cab" sizes="(min-width: 1024px) 40vw, 100vw" />
            </figure>
          </header>
          <ul className="included" data-reveal-stagger="">
            {included.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container-x">
          <header className="section-head">
            <p className="label label--rust" data-reveal="">Getting started</p>
            <h2 className="display display--xl" data-reveal="">From packet <em className="serif">to first load.</em></h2>
          </header>
          <Process />
        </div>
      </section>

      <section className="section section--ink" style={{ paddingBlock: 'clamp(3.5rem, 7vw, 6rem)' }}>
        <div className="container-x">
          <p className="label label--signal" style={{ marginBottom: '1.5rem' }}>Other equipment</p>
          <div className="related">
            {others.map((k) => (
              <Link key={k} href={`/services/${k}`}>
                <Rig type={k} />
                <strong>{equipment[k].name}</strong>
                <span className="mono">{equipment[k].spec}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Cta settings={settings} />
    </>
  );
}
