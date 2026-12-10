import {Motion} from '@/components/Motion';
import {ScrollEngine} from '@/components/ScrollEngine';
import {ScrollProgress} from '@/components/ScrollProgress';
import {StickyCta} from '@/components/StickyCta';
import {Contact} from '@/components/site/Contact';
import {Faq} from '@/components/site/Faq';
import {Hero} from '@/components/site/Hero';
import {Nav} from '@/components/site/Nav';
import {Problems} from '@/components/site/Problems';
import {Process} from '@/components/site/Process';
import {Products} from '@/components/site/Products';
import {Services} from '@/components/site/Services';
import {Technology} from '@/components/site/Technology';
import {Testimonials} from '@/components/site/Testimonials';
import {Trust} from '@/components/site/Trust';
import {Why} from '@/components/site/Why';
import {Work} from '@/components/site/Work';
import {getDict, type Locale} from '@/i18n';

export default async function Page({params}: {params: Promise<{lang: string}>}) {
  const t = getDict((await params).lang as Locale);
  return (
    <>
      <ScrollEngine />
      <Motion />
      <ScrollProgress />
      <a className="sr-only" href="#contact">{t.common.skip}</a>
      <Nav />
      <main>
        <Hero />
        <Problems />
        <Services />
        <Trust />
        <Products />
        <Process />
        <Technology />
        <Why />
        <Testimonials />
        <Work />
        <Faq />
        <Contact />
      </main>
      <StickyCta />
    </>
  );
}
