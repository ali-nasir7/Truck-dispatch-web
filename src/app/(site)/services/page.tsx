import Link from 'next/link';
import { Comparison, Cta, PageHero } from '@/components/site/Sections';
import { SpecSheet } from '@/components/home/SpecSheet';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { Rig } from '@/components/ui/Rig';
import { equipment, equipmentKeys, included } from '@/content/site';
import { pad2 } from '@/lib/format';
import { metaFor } from '@/lib/seo/meta';
import { getSettings } from '@/lib/settings';

export const generateMetadata = () =>
  metaFor({
  title: 'Truck Dispatch Services | {{name}}',
  description: 'Dispatch for dry van, reefer, flatbed and step deck, power only, box truck and hotshot carriers. Load booking, rate negotiation, broker packets, invoicing and detention claims.',
  path: '/services',
  image: 'dusk-lot',
});

export default async function ServicesPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero
        image="dusk-lot"
        label="Services"
        title={<>Dispatch for <em className="serif">every</em> rig.</>}
        lede="Specialized, high-touch truck dispatch tailored to your equipment, from 53′ dry vans to hotshot goosenecks."
        crumbs={[{ href: '/', label: 'Home' }, { label: 'Services' }]}
      />

      <section className="section section--paper">
        <div className="container-x">
          <div style={{ display: 'grid', gap: 'clamp(3rem, 6vw, 5rem)' }}>
            {equipmentKeys.map((k, i) => {
              const eq = equipment[k];
              const flip = i % 2 === 1;
              return (
                <article key={k} className="svc-feature" data-reveal="" style={{ display: 'grid', gap: '2rem', alignItems: 'center' }}>
                  <div className={`svc-feature__grid${flip ? ' is-flipped' : ''}`}>
                    <Link href={`/services/${k}`} className="svc-feature__media" aria-hidden="true" tabIndex={-1}>
                      <Picture img={eq.image} sizes="(min-width: 1024px) 50vw, 100vw" decorative />
                    </Link>
                    <div className="svc-feature__copy">
                      <p className="mono svc-feature__num">{pad2(i + 1)} · {eq.spec}</p>
                      <h2 className="display display--lg" style={{ color: 'var(--color-petrol)' }}>
                        <Link href={`/services/${k}`}>{eq.name}</Link>
                      </h2>
                      <p className="svc-feature__summary">{eq.summary}</p>
                      <div className="svc-feature__rig"><Rig type={k} /></div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem 1.5rem', alignItems: 'center' }}>
                        <Link className="btn btn--signal" href={`/services/${k}`}>
                          <span>{eq.name} dispatch</span>
                          <Icon name="arrow" />
                        </Link>
                        <Link className="link-arrow" href={`/dispatch-fit?equipment=${k}`}>
                          <span>Find your fit</span>
                          <Icon name="arrow" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section--ink">
        <div className="container-x">
          <header className="section-head section-head--split">
            <div>
              <p className="label label--signal" data-reveal="">Included with every truck</p>
              <h2 className="display display--xl" data-reveal="">The whole <em className="serif">back office.</em></h2>
            </div>
            <p className="section-head__lede" data-reveal="">Whatever you pull, your dispatcher handles the work that keeps freight moving and money coming in.</p>
          </header>
          <ul className="included" data-reveal-stagger="">
            {included.map((x) => <li key={x}>{x}</li>)}
          </ul>
          <Comparison name={settings.business_name} />
        </div>
      </section>

      <section className="section section--sand">
        <div className="container-x">
          <header className="section-head">
            <p className="label label--rust" data-reveal="">Compare equipment</p>
            <h2 className="display display--xl" data-reveal="">The spec sheet.</h2>
          </header>
          <SpecSheet />
        </div>
      </section>

      <Cta settings={settings} />
    </>
  );
}
