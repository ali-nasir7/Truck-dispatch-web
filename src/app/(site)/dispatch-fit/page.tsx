import { FitBlock } from '@/components/fit/FitBlock';
import { FaqList } from '@/components/site/Sections';
import { Picture } from '@/components/ui/Picture';
import { faq } from '@/content/site';
import { metaFor } from '@/lib/seo/meta';
import { getSettings } from '@/lib/settings';

export const generateMetadata = () =>
  metaFor({
  title: 'Find Your Dispatch Fit | {{name}}',
  description: 'Tell us your equipment, home base, lanes and preferences in a few quick steps, and send your dispatch profile straight to the {{name}} dispatch team.',
  path: '/dispatch-fit',
  image: 'night-interchange',
});

export default async function DispatchFitPage() {
  const settings = await getSettings();
  const items = [...(faq['Dispatch Fit'] ?? []), ...(faq['Getting started']?.slice(0, 2) ?? [])];
  return (
    <>
      <section className="fit-section section section--ink" style={{ paddingTop: 'calc(var(--header-h) + clamp(2.5rem, 6vw, 4.5rem))' }}>
        <div className="fit-section__bg" aria-hidden="true"><Picture img="night-interchange" priority sizes="100vw" decorative /></div>
        <div className="container-x">
          <header className="section-head section-head--split">
            <div>
              <p className="label label--signal">Dispatch Fit · about 2 minutes</p>
              <h1 className="display display--xl" style={{ marginTop: '1rem' }}>Find your <em className="serif">dispatch fit.</em></h1>
            </div>
            <p className="section-head__lede">
              Tell us what you run, where you start and where you want to go. We build your dispatch profile as you answer. It’s a planning tool, not a load board, so there are no fake loads or promised rates.
            </p>
          </header>
          <FitBlock />
        </div>
      </section>
      <section className="section section--cream">
        <div className="container-x faq-teaser__grid">
          <header className="faq-teaser__head">
            <p className="label label--rust">Good to know</p>
            <h2 className="display display--xl">Before <em className="serif">you send.</em></h2>
          </header>
          <FaqList items={items} name={settings.business_name} />
        </div>
      </section>
    </>
  );
}
