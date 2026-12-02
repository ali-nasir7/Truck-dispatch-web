import Link from 'next/link';
import { FitBlock } from '@/components/fit/FitBlock';
import { ServicesIndex } from '@/components/home/ServicesIndex';
import { SpecSheet } from '@/components/home/SpecSheet';
import { Comparison, Cta, FaqList, Process, Values } from '@/components/site/Sections';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { about, equipment, equipmentKeys, faqFlat, hero } from '@/content/site';
import { pad2 } from '@/lib/format';
import { pageMeta } from '@/lib/seo/site';
import { getSettings } from '@/lib/settings';

export const metadata = pageMeta({
  title: 'J&T Hauling 2 LLC | Truck Dispatch for Owner-Operators & Fleets',
  description: 'Reliable truck dispatch built around your business. J&T Hauling 2 LLC helps owner-operators and fleets find freight, negotiate rates and handle the back office, with no forced dispatch.',
  path: '/',
  image: 'hero-dusk',
});

export default async function HomePage() {
  const settings = await getSettings();
  const items = equipmentKeys.map((k) => ({ key: k, name: equipment[k].name, spec: equipment[k].spec, summary: equipment[k].summary, image: equipment[k].image }));
  const homeFaq = faqFlat.filter((f) => f.home);

  return (
    <>
      {/* ======================================================== HERO */}
      <section className="hero">
        <div className="hero__media" data-parallax="0.18">
          <Picture img="hero-dusk" priority sizes="100vw" />
        </div>
        <div className="hero__veil" aria-hidden="true" />
        <div className="container-x hero__inner">
          <p className="hero__eyebrow label hero-in" style={{ '--hd': '.2s' } as React.CSSProperties}>
            <span className="hero__mile mono">Mile 001</span>
            <span>{hero.eyebrow}</span>
          </p>
          <h1 className="hero__title">
            <span className="visually-hidden">{hero.titleLines.join(' ')}</span>
            {hero.titleLines.map((line, i) => (
              <span key={line} className={`hero__line${i === hero.titleLines.length - 1 ? ' hero__line--accent' : ''}`} aria-hidden="true">
                <span style={{ '--i': i } as React.CSSProperties}>{line}</span>
              </span>
            ))}
          </h1>
          <div className="hero__bottom hero-in" style={{ '--hd': '.75s' } as React.CSSProperties}>
            <p className="hero__lede">{hero.lede}</p>
            <div className="hero__ctas">
              <Link className="btn btn--signal btn--lg" href="/dispatch-fit">
                <span>Find your dispatch fit</span>
                <Icon name="arrow" />
              </Link>
              <Link className="btn btn--ghost-light btn--lg" href="/services">
                <span>Explore services</span>
              </Link>
            </div>
            <ul className="hero__points">
              {hero.points.map((p) => (
                <li key={p}><Icon name="check" />{p}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="hero__coords mono" aria-hidden="true">39.8283° N · 98.5795° W <span>Center of the lower 48</span></p>
        <svg className="hero__route" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
          <path className="hero__route-shadow" d="M-20 92 C 220 92, 300 40, 560 46 S 900 104, 1140 70 S 1380 28, 1460 34" />
          <path className="hero__route-line" id="hero-route" d="M-20 92 C 220 92, 300 40, 560 46 S 900 104, 1140 70 S 1380 28, 1460 34" />
          <circle className="hero__route-dot" r="5">
            <animateMotion dur="14s" repeatCount="indefinite" rotate="auto">
              <mpath href="#hero-route" />
            </animateMotion>
          </circle>
        </svg>
        <a className="hero__scroll" href="#intro">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <defs><path id="ring" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" /></defs>
            <text><textPath href="#ring" textLength="272" lengthAdjust="spacing">Keep rolling · Scroll down · Keep rolling ·</textPath></text>
          </svg>
          <Icon name="arrow-down" className="hero__scroll-arrow" />
          <span className="visually-hidden">Scroll to introduction</span>
        </a>
      </section>

      {/* ======================================================== INTRO */}
      <section className="intro section section--cream" id="intro">
        <div className="container-x intro__grid">
          <div>
            <p className="label label--rust" data-reveal="">01 · Who we are</p>
            <h2 className="display display--xl intro__title" data-reveal="">
              Built around the people <em className="serif">behind the wheel.</em>
            </h2>
            <div className="intro__body" data-reveal="">
              {about.body.map((p) => <p key={p}>{p}</p>)}
            </div>
            <blockquote className="intro__quote" data-reveal=""><p>{about.quote}</p></blockquote>
            <Link className="link-arrow" href="/about" data-reveal="">
              <span>More about J&amp;T</span>
              <Icon name="arrow" />
            </Link>
          </div>
          <div className="intro__media">
            <figure className="intro__photo intro__photo--main" data-reveal="clip">
              <Picture img="desert-run" sizes="(min-width: 1024px) 40vw, 82vw" position="38% 55%" />
            </figure>
            <figure className="intro__photo intro__photo--inset" data-reveal="clip">
              <Picture img="driver-cab" sizes="(min-width: 1024px) 20vw, 46vw" />
            </figure>
            <p className="intro__tag mono" aria-hidden="true"><span />Dispatch desk · Always planning the next load</p>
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

      {/* ======================================================== SERVICES */}
      <section className="section section--ink">
        <div className="container-x">
          <header className="section-head section-head--split">
            <div>
              <p className="label label--signal" data-reveal="">02 · Services</p>
              <h2 className="display display--xl" data-reveal="">Dispatch for <em className="serif">every</em> rig.</h2>
            </div>
            <p className="section-head__lede" data-reveal="">
              Specialized truck dispatch tailored to your equipment. Every trailer class needs its own dispatch strategy, shipper mix and market timing.
            </p>
          </header>
          <ServicesIndex
            items={items}
            thumbs={{}}
            previews={items.map((it) => (
              <div className="svc-preview__item" key={it.key} data-preview-key={it.image}>
                <Picture img={it.image} sizes="352px" decorative />
              </div>
            ))}
          />
        </div>
      </section>

      {/* ======================================================== SPEC SHEET */}
      <section className="section section--sand" id="equipment">
        <div className="container-x">
          <header className="section-head section-head--split">
            <div>
              <p className="label label--rust" data-reveal="">03 · Equipment we support</p>
              <h2 className="display display--xl" data-reveal="">The spec sheet.</h2>
            </div>
            <p className="section-head__lede" data-reveal="">
              Select an equipment type to review typical operating parameters. Figures are industry-typical and vary by truck, trailer and broker.
            </p>
          </header>
          <SpecSheet />
        </div>
      </section>

      {/* ======================================================== PROCESS */}
      <section className="section section--cream" id="how-it-works">
        <div className="container-x">
          <header className="section-head">
            <p className="label label--rust" data-reveal="">04 · How it works</p>
            <h2 className="display display--xl" data-reveal="">From carrier packet <em className="serif">to first load.</em></h2>
            <p className="section-head__lede" data-reveal="">No endless paperwork or confusing terms. Getting rolling with a dedicated dispatcher takes four steps.</p>
          </header>
          <Process />
        </div>
      </section>

      {/* ======================================================== WHY */}
      <section className="section section--petrol">
        <div className="container-x">
          <header className="section-head section-head--split">
            <div>
              <p className="label label--teal" data-reveal="">05 · Why J&amp;T</p>
              <h2 className="display display--xl" data-reveal="">We protect your authority <em className="serif">and your margins.</em></h2>
            </div>
            <p className="section-head__lede" data-reveal="">We don’t just book loads. We defend your rate, handle the paperwork and keep you rolling, with zero forced dispatch.</p>
          </header>
          <Values />
          <Comparison />
        </div>
      </section>

      {/* ======================================================== DISPATCH FIT */}
      <section className="fit-section section section--ink" id="dispatch-fit">
        <div className="fit-section__bg" aria-hidden="true"><Picture img="night-interchange" sizes="100vw" decorative /></div>
        <div className="container-x">
          <header className="section-head section-head--split">
            <div>
              <p className="label label--signal" data-reveal="">06 · Dispatch Fit</p>
              <h2 className="display display--xl" data-reveal="">Find your <em className="serif">dispatch fit.</em></h2>
            </div>
            <p className="section-head__lede" data-reveal="">
              Answer a few quick questions about your truck, home base and lanes. Your profile builds as you go, and one tap sends it to our dispatch team.
            </p>
          </header>
          <FitBlock />
        </div>
      </section>

      {/* ======================================================== FAQ */}
      <section className="section section--cream">
        <div className="container-x faq-teaser__grid">
          <header className="faq-teaser__head">
            <p className="label label--rust" data-reveal="">07 · Questions</p>
            <h2 className="display display--xl" data-reveal="">Straight <em className="serif">answers.</em></h2>
            <p data-reveal="">Fees, documents, new authorities and how you get paid.</p>
            <Link className="link-arrow" href="/faq" data-reveal="">
              <span>All questions</span>
              <Icon name="arrow" />
            </Link>
          </header>
          <FaqList items={homeFaq} />
        </div>
      </section>

      <Cta settings={settings} />
    </>
  );
}
