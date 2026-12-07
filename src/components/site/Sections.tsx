import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Picture, type ImageKey } from '@/components/ui/Picture';
import { comparison, documents, processSteps, values, type Faq } from '@/content/site';
import { withName } from '@/lib/brand';
import { pad2, telHref } from '@/lib/format';
import { hoursLines, type Settings } from '@/lib/settings';

/* ------------------------------------------------------------- Page hero */
export function PageHero({
  image,
  label,
  title,
  lede,
  crumbs,
}: {
  image: ImageKey;
  label: string;
  title: React.ReactNode;
  lede?: string;
  crumbs: { href?: string; label: string }[];
}) {
  return (
    <section className="page-hero">
      <div className="page-hero__media" data-parallax="0.12">
        <Picture img={image} priority sizes="100vw" decorative />
      </div>
      <div className="container-x page-hero__inner">
        <ol className="crumbs" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <li key={i}>{c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>
          ))}
        </ol>
        <p className="label label--signal">{label}</p>
        <h1 className="display page-hero__title">{title}</h1>
        {lede && <p className="page-hero__lede">{lede}</p>}
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Process */
export function Process() {
  return (
    <div className="process__grid">
      <ol className="steps">
        <svg className="steps__road" viewBox="0 0 24 400" preserveAspectRatio="none" aria-hidden="true">
          <path className="steps__road-base" d="M12 0V400" />
          <path className="steps__road-draw" d="M12 0V400" pathLength={1} data-draw-on-scroll="" />
        </svg>
        {processSteps.map((s, i) => (
          <li className="step" key={s.title} data-reveal="">
            <span className="step__marker mono" aria-hidden="true">{pad2(i + 1)}</span>
            <div className="step__body">
              <h3 className="step__title">
                <span className="visually-hidden">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p>{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <aside className="docs" data-reveal="">
        <p className="label label--teal">Carrier packet checklist</p>
        <h3 className="docs__title">What you’ll need</h3>
        <ul className="docs__list">
          {documents.map((d) => (
            <li key={d.title}>
              <Icon name="check" className="docs__check" />
              <div>
                <strong>{d.title}</strong>
                <span>{d.text}</span>
              </div>
            </li>
          ))}
        </ul>
        <Link className="btn btn--signal btn--block" href="/dispatch-fit">
          <span>Start with Dispatch Fit</span>
          <Icon name="arrow" />
        </Link>
        <Link className="docs__ask" href="/contact">
          Prefer to ask a question first? <span>Contact us</span>
        </Link>
      </aside>
    </div>
  );
}

/* ---------------------------------------------------------------- Values */
export function Values() {
  return (
    <ul className="values" data-reveal-stagger="">
      {values.map((v, i) => (
        <li className="value" key={v.title}>
          <div className="value__top">
            <span className="value__icon"><Icon name={v.icon} /></span>
            <span className="value__num mono">{pad2(i + 1)}</span>
          </div>
          <h3 className="value__title">{v.title}</h3>
          <p>{v.text}</p>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------ Comparison */
export function Comparison({ name }: { name: string }) {
  return (
    <div className="compare" data-reveal="">
      <table className="compare__table">
        <caption className="compare__caption">
          <span className="label label--teal">Side by side</span>Dispatching alone vs. with {name}
        </caption>
        <thead>
          <tr>
            <th scope="col">What changes</th>
            <th scope="col">Self-dispatching</th>
            <th scope="col" className="compare__us">With {name}</th>
          </tr>
        </thead>
        <tbody>
          {comparison.map((r) => (
            <tr key={r.metric}>
              <th scope="row">{r.metric}</th>
              <td>{r.alone}</td>
              <td className="compare__us"><Icon name="check" />{r.with}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------------------------- FAQ */
export function FaqList({ items, name }: { items: Faq[]; name: string }) {
  return (
    <div className="faq-list" data-reveal-stagger="">
      {items.map((f) => (
        <details className="faq" key={f.q}>
          <summary className="faq__q">
            <span>{f.q}</span>
            <span className="faq__icon" aria-hidden="true"><Icon name="plus" /></span>
          </summary>
          <div className="faq__a"><p>{withName(f.a, name)}</p></div>
        </details>
      ))}
    </div>
  );
}

export function faqJsonLd(items: Faq[], name: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: withName(f.a, name) } })),
  };
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

/* ------------------------------------------------------------- Final CTA */
export function Cta({ settings: s }: { settings: Settings }) {
  const hours = hoursLines(s);
  return (
    <section className="cta" aria-labelledby="cta-title">
      <div className="cta__media" data-parallax="0.12">
        <Picture img="sunset-highway" sizes="100vw" decorative />
      </div>
      <div className="cta__veil" aria-hidden="true" />
      <div className="container-x cta__inner">
        <p className="label label--signal" data-reveal="">Next exit: more miles that pay</p>
        <h2 className="cta__title" id="cta-title" data-reveal="">
          Ready <em className="serif">to roll?</em>
        </h2>
        <p className="cta__lede" data-reveal="">
          Stop giving away hard-earned profit to low-ball rates. Partner with a dispatch team that treats your truck like our own.
        </p>
        <div className="cta__actions" data-reveal="">
          <Link className="btn btn--signal btn--lg" href="/dispatch-fit">
            <span>Start with Dispatch Fit</span>
            <Icon name="arrow" />
          </Link>
          {s.business_phone ? (
            <a className="btn btn--ghost-light btn--lg" href={telHref(s.business_phone)}>
              <Icon name="phone" />
              <span>{s.business_phone}</span>
            </a>
          ) : (
            <Link className="btn btn--ghost-light btn--lg" href="/contact">
              <span>Ask a question first</span>
            </Link>
          )}
        </div>
        {(s.cta_note || s.business_email || hours.length > 0) && (
          <ul className="cta__meta mono" data-reveal="">
            {s.cta_note && <li>{s.cta_note}</li>}
            {s.business_email && <li><a href={`mailto:${s.business_email}`}>{s.business_email}</a></li>}
            {hours[0] && <li>{hours[0]}</li>}
          </ul>
        )}
      </div>
    </section>
  );
}
