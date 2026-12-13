import React, { useEffect, useState } from 'react';
import { Language, MenuData, OffersData, SiteConfig } from './types';
import { TRANSLATIONS } from './data/translations';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CafeShowcaseSection } from './components/CafeShowcaseSection';
import { MenuSection } from './components/MenuSection';
import { GallerySection } from './components/GallerySection';
import { VideoSection } from './components/VideoSection';
import { OffersSection } from './components/OffersSection';
import { LocationContactSection } from './components/LocationContactSection';
import { AboutSection } from './components/AboutSection';
import { ConsentBanner } from './components/ConsentBanner';
import { Footer } from './components/Footer';
import { ContentSection, type SiteContent } from './components/ContentSection';

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const [menuData, setMenuData] = useState<MenuData | null>(null);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState(false);
  const [activeMenuFilter, setActiveMenuFilter] = useState<string>('all');

  const [offersData, setOffersData] = useState<OffersData | null>(null);
  const [siteConfig, setSiteConfig] = useState<SiteConfig | null>(null);

  const [content, setContent] = useState<SiteContent | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    fetch('/api/content').then(r => r.ok ? r.json() : null).then(c => { if(c) setContent(c); }).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;

    async function loadSiteData() {
      try {
        const [menuRes, offersRes, configRes] = await Promise.all([
          fetch('/api/menu').catch(() => null),
          fetch('/data/offers.json'),
          fetch('/data/site-config.json')
        ]);

        let resolvedMenuRes = menuRes;
        if (!resolvedMenuRes?.ok || !resolvedMenuRes.headers.get('content-type')?.includes('application/json')) {
          resolvedMenuRes = await fetch('/data/menu.json');
        }
        if (!resolvedMenuRes.ok) throw new Error('Menu load error');
        const menuJson = (await resolvedMenuRes.json()) as MenuData;

        if (active) {
          setMenuData(menuJson);
          setMenuLoading(false);
        }

        if (offersRes.ok) {
          const offersJson = (await offersRes.json()) as OffersData;
          if (active) setOffersData(offersJson);
        }

        if (configRes.ok) {
          const configJson = (await configRes.json()) as SiteConfig;
          if (active) setSiteConfig(configJson);
        }
      } catch {
        if (active) {
          setMenuError(true);
          setMenuLoading(false);
        }
      }
    }

    loadSiteData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(()=>{if(!content?.seo)return;document.title=lang==='ar'?content.seo.titleAr:content.seo.titleEn;document.querySelector('meta[name="description"]')?.setAttribute('content',lang==='ar'?content.seo.descriptionAr:content.seo.descriptionEn);},[content,lang]);
  const t = content?.translations?.[lang] || TRANSLATIONS[lang];
  const showOffers = Boolean((content?.offers || offersData)?.visible && (content?.offers || offersData)?.items.length);

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const handleSelectMenuPreset = (preset: 'all' | 'beverages' | 'desserts') => {
    setActiveMenuFilter(preset);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5EE] text-[#111714]">
      <Navbar
        lang={lang}
        t={t.nav}
        showOffers={showOffers}
        onToggleLang={handleToggleLang}
        onSelectMenuPreset={handleSelectMenuPreset}
      />

      <main className="flex-1">
        <HeroSection
          lang={lang}
          t={t.hero} slides={content?.heroSlides} poster={content?.heroPoster} brand={content?.config.brand}
          onJumpToCoffee={() => setActiveMenuFilter('beverages')}
        />
        <CafeShowcaseSection
          lang={lang}
          media={content?.showcaseMedia}
          onJumpToCategory={(categoryId) => setActiveMenuFilter(categoryId)}
        />
        <MenuSection
          lang={lang}
          t={t.menu}
          menuData={menuData}
          loading={menuLoading}
          error={menuError}
          activeFilter={activeMenuFilter}
          onFilterChange={setActiveMenuFilter}
        />
        <GallerySection lang={lang} t={t.gallery} items={content?.gallery} />
        <VideoSection lang={lang} t={t.videos} media={content?.videos} />
        <OffersSection lang={lang} t={t.offers} offersData={content?.offers || offersData} />
        <LocationContactSection lang={lang} t={t.location} config={content?.config || siteConfig} />
        <AboutSection lang={lang} t={t.about} />
        <ContentSection lang={lang} sections={content?.extraSections || []} />
      </main>

      <Footer
        lang={lang}
        t={t.footer}
        navT={t.nav}
        showOffers={showOffers}
        config={content?.config || siteConfig}
      />

      <ConsentBanner t={t.consent} config={content?.config || siteConfig} />
    </div>
  );
}
