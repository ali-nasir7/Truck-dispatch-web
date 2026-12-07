import Link from 'next/link';
import { Cta, FaqList, JsonLd, PageHero, faqJsonLd } from '@/components/site/Sections';
import { Icon } from '@/components/ui/Icon';
import { faq, faqFlat } from '@/content/site';
import { metaFor } from '@/lib/seo/meta';
import { getSettings } from '@/lib/settings';

export const generateMetadata = () =>
  metaFor({
  title: 'Truck Dispatch FAQ | {{name}}',
  description: 'Answers about getting started, documents, new MC authorities, forced dispatch, rate negotiation, paperwork, detention and how you get paid.',
  path: '/faq',
  image: 'trailer-sunset',
});

export default async function FaqPage() {
  const settings = await getSettings();
  return (
    <>
      <JsonLd data={faqJsonLd(faqFlat, settings.business_name)} />
      <PageHero
        image="trailer-sunset"
        label="FAQ"
        title={<>Straight <em className="serif">answers.</em></>}
        lede="Everything you need to know about our dispatch terms, documents and how we protect your trucking company."
        crumbs={[{ href: '/', label: 'Home' }, { label: 'FAQ' }]}
      />
      <section className="section section--cream">
        <div className="container-x faq-teaser__grid">
          <header className="faq-teaser__head">
            <p className="label label--rust">Still have a question?</p>
            <h2 className="display display--lg">Ask us about your truck <em className="serif">or authority.</em></h2>
            <p>We’re happy to talk through your situation before you commit to anything.</p>
            <Link className="btn btn--signal" href="/contact"><span>Contact us</span><Icon name="arrow" /></Link>
          </header>
          <div>
            {Object.entries(faq).map(([group, items]) => (
              <div className="faq-group" key={group}>
                <h2 className="faq-group__title">{group}</h2>
                <FaqList items={items} name={settings.business_name} />
              </div>
            ))}
          </div>
        </div>
      </section>
      <Cta settings={settings} />
    </>
  );
}
