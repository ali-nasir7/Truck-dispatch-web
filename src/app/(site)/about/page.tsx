import Link from 'next/link';
import { Cta, PageHero, Process, Values } from '@/components/site/Sections';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { about, regions, type RegionKey } from '@/content/site';
import { withName } from '@/lib/brand';
import { pad2 } from '@/lib/format';
import { metaFor } from '@/lib/seo/meta';
import { getSettings } from '@/lib/settings';

export const generateMetadata = () =>
  metaFor({
  title: 'About Us | {{name}}',
  description: '{{name}} provides transparent, carrier-first truck dispatch for independent motor carriers and fleet operators: lane strategy, driver approval and back-office support.',
  path: '/about',
  image: 'mono-highway',
});

export default async function AboutPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero
        image="mono-highway"
        label={`About ${settings.business_name}`}
        title={<>Built around the people <em className="serif">behind the wheel.</em></>}
        lede="Carrier-first truck dispatch for owner-operators and fleets. We find the freight, negotiate the rate and handle the back office, and you keep the final say."
        crumbs={[{ href: '/', label: 'Home' }, { label: 'About' }]}
      />

      <section className="section section--cream">
        <div className="container-x intro__grid">
          <div>
            <p className="label label--rust" data-reveal="">Our approach</p>
            <h2 className="display display--lg intro__title" data-reveal="">Your truck. Your rules. <em className="serif">Our hustle.</em></h2>
            <div className="intro__body" data-reveal="">
              {about.body.map((p) => <p key={p}>{withName(p, settings.business_name)}</p>)}
            </div>
            <blockquote className="intro__quote" data-reveal=""><p>{about.quote}</p></blockquote>
          </div>
          <div className="intro__media">
            <figure className="intro__photo intro__photo--main" data-reveal="clip">
              <Picture img="fleet" sizes="(min-width: 1024px) 40vw, 82vw" position="30% 55%" />
            </figure>
            <figure className="intro__photo intro__photo--inset" data-reveal="clip">
              <Picture img="route-planning" sizes="(min-width: 1024px) 20vw, 46vw" />
            </figure>
          </div>
        </div>
        <div className="container-x">
          <ol className="pillars" data-reveal-stagger="">
            {about.pillars.map((p, i) => (
              <li className="pillar" key={p.title}>
                <span className="pillar__num mono">{pad2(i + 1)}</span>
                <h3 className="pillar__title">{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--petrol">
        <div className="container-x">
          <header className="section-head section-head--split">
            <div>
              <p className="label label--teal" data-reveal="">What we stand for</p>
              <h2 className="display display--xl" data-reveal="">Carrier first, <em className="serif">every load.</em></h2>
            </div>
            <p className="section-head__lede" data-reveal="">We don’t just book loads. We protect your authority, defend your margins and keep you rolling with zero forced dispatch.</p>
          </header>
          <Values />
        </div>
      </section>

      <section className="section section--ink">
        <div className="container-x">
          <header className="section-head section-head--split">
            <div>
              <p className="label label--signal" data-reveal="">Where freight moves</p>
              <h2 className="display display--xl" data-reveal="">Lanes across <em className="serif">the lower 48.</em></h2>
            </div>
            <p className="section-head__lede" data-reveal="">
              Whether you run regional triangles or coast-to-coast, we plan around the major U.S. freight markets and your home time.
            </p>
          </header>
          <div className="region-grid" data-reveal-stagger="">
            {(Object.keys(regions) as RegionKey[]).map((k) => (
              <article className="region" key={k}>
                <h3>{regions[k].name}</h3>
                <p>{regions[k].text}</p>
                <ul aria-label="Major hubs">{regions[k].hubs.map(([city]) => <li key={city}>{city}</li>)}</ul>
              </article>
            ))}
            <article className="region" style={{ background: 'var(--color-signal-600)' }}>
              <h3>Plan your lanes</h3>
              <p style={{ color: 'rgb(255 255 255 / .9)' }}>Map your home base and preferred regions in a couple of minutes.</p>
              <Link className="link-arrow" href="/dispatch-fit" style={{ justifySelf: 'start' }}>
                <span>Open Dispatch Fit</span>
                <Icon name="arrow" />
              </Link>
            </article>
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container-x">
          <header className="section-head">
            <p className="label label--rust" data-reveal="">How it works</p>
            <h2 className="display display--xl" data-reveal="">Four steps <em className="serif">to rolling.</em></h2>
          </header>
          <Process />
        </div>
      </section>

      <Cta settings={settings} />
    </>
  );
}
