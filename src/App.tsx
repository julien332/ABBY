import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { CustomCursor } from './components/CustomCursor';
import { ErrorBoundary } from './components/ErrorBoundary';

const AboutView = lazy(() => import('./components/AboutView'));
const MenuView = lazy(() => import('./components/MenuView'));
const ContactModal = lazy(() => import('./components/ContactModal'));
const AdminView = lazy(() => import('./components/AdminView'));

const BASE_CANONICAL_URL = 'https://www.abbyparis.fr';

const ROUTE_SEO: Record<string, { title: string; description: string; path: string }> = {
  '/': {
    title: 'ABBY — Pasta Fresca Paris 9e | Restaurant de Pâtes Fraîches',
    description:
      "Le temple de la pasta fresca au 36 Rue Condorcet, Paris 9e, par l'équipe de BOBBY et VAFAMOC. Pâtes fraîches maison, produits d'Italie et trouvailles locales.",
    path: '/',
  },
  '/a-propos': {
    title: 'À propos d’ABBY — Pasta Fresca Paris 9e | BOBBY & VAFAMOC',
    description:
      "Après BOBBY dans le 18e et VAFAMOC dans le 10e, ABBY installe son temple de la pasta fresca au coeur du 9e arrondissement de Paris, 36 Rue Condorcet.",
    path: '/a-propos',
  },
  '/menu': {
    title: 'La Carte & Le Menu — ABBY Pasta Fresca Paris 9e',
    description:
      'Découvrez la carte du midi et du soir d’ABBY : antipasti, pâtes fraîches façonnées sur place et dolci au 36 Rue Condorcet, Paris 9e.',
    path: '/menu',
  },
};

function syncDocumentSeo(currentPath: string) {
  if (typeof document === 'undefined') return;
  const meta = ROUTE_SEO[currentPath] || ROUTE_SEO['/'];
  const canonicalUrl = `${BASE_CANONICAL_URL}${meta.path === '/' ? '/' : meta.path}`;

  document.title = meta.title;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', meta.description);
  setMeta('meta[property="og:title"]', meta.title);
  setMeta('meta[property="og:description"]', meta.description);
  setMeta('meta[property="og:url"]', canonicalUrl);
  setMeta('meta[name="twitter:title"]', meta.title);
  setMeta('meta[name="twitter:description"]', meta.description);

  const canonicalEl = document.querySelector('link[rel="canonical"]');
  if (canonicalEl) {
    canonicalEl.setAttribute('href', canonicalUrl);
  }
}

function shouldAutoOpenZenchefWidget(): boolean {
  if (typeof window === 'undefined') return false;
  const isWideViewport = window.matchMedia('(min-width: 768px)').matches;
  const hasFinePointer = window.matchMedia('(any-pointer: fine)').matches;
  const isSmartphoneUA = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
  return isWideViewport && (hasFinePointer || !isSmartphoneUA);
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      if (['/a-propos', '/about'].includes(path)) return '/a-propos';
      if (['/menu', '/carte'].includes(path)) return '/menu';
      if (['/contact'].includes(path)) return '/contact';
      return '/';
    }
    return '/';
  });

  const [autoOpenZenchefWidget] = useState<boolean>(() => shouldAutoOpenZenchefWidget());
  const [contactModalOpen, setContactModalOpen] = useState(false);

  // Détection secrète de l'accès administrateur via le hash (#admin)
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.location.hash === '#admin';
    }
    return false;
  });

  // Synchronisation dynamique SEO (titre, description, canonique, OpenGraph) selon la route
  useEffect(() => {
    syncDocumentSeo(currentPath);
  }, [currentPath]);

  // Initialisation unique du SDK Zenchef (pastille flottante de réservation)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const id = 'zenchef-sdk';
    const el = document.getElementsByTagName('script')[0];
    if (document.getElementById(id) || !el?.parentNode) return;
    const js = document.createElement('script');
    js.id = id;
    js.src = 'https://sdk.zenchef.com/v1/sdk.min.js';
    el.parentNode.insertBefore(js, el);
  }, []);

  // Synchronisation de l'URL pour l'administration (#admin)
  useEffect(() => {
    const handleHashChange = () => {
      setIsAdminOpen(window.location.hash === '#admin');
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleCloseAdmin = () => {
    if (window.location.hash === '#admin') {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    setIsAdminOpen(false);
  };

  // Synchronize route with HTML5 History API for SEO / Sitelinks
  const navigate = (path: string) => {
    if (path === '/contact') {
      setContactModalOpen(true);
      return;
    }

    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle browser back and forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (['/a-propos', '/about'].includes(path)) {
        setCurrentPath('/a-propos');
      } else if (['/menu', '/carte'].includes(path)) {
        setCurrentPath('/menu');
      } else {
        setCurrentPath('/');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#2E2E2E] text-[#D9D9D9] flex flex-col font-body selection:bg-[#966EA3] selection:text-white md:cursor-none">
        {/* CURSEUR PERSONNALISÉ PENNE (desktop/souris uniquement) */}
        <CustomCursor />

        {/* SEMANTIC HEADER & NAVBAR (3 SECTIONS) */}
        <Navbar
          currentPath={currentPath}
          navigate={navigate}
          onOpenContact={() => setContactModalOpen(true)}
        />

        {/* MAIN VIEW CONTAINER WITH ROUTE CODE SPLITTING */}
        <div className="flex-1 w-full">
          {currentPath === '/' && (
            <HomeView
              navigate={navigate}
              onOpenContact={() => setContactModalOpen(true)}
            />
          )}

          <Suspense fallback={<div className="min-h-screen bg-[#2E2E2E]" aria-hidden="true" />}>
            {currentPath === '/a-propos' && (
              <AboutView navigate={navigate} />
            )}

            {currentPath === '/menu' && (
              <MenuView
                navigate={navigate}
                onOpenContact={() => setContactModalOpen(true)}
              />
            )}
          </Suspense>
        </div>

        {/* CONTACT & LOCAL GEO MODAL */}
        {contactModalOpen && (
          <Suspense fallback={null}>
            <ContactModal
              isOpen={contactModalOpen}
              onClose={() => setContactModalOpen(false)}
            />
          </Suspense>
        )}

        {/* ACCÈS SECRET ADMIN (#admin) */}
        {isAdminOpen && (
          <Suspense fallback={null}>
            <AdminView onClose={handleCloseAdmin} />
          </Suspense>
        )}

        {/* PASTILLE FLOTTANTE ZENCHEF */}
        <div
          className="zc-widget-config"
          data-restaurant="rpid_C4AB4KEE"
          {...(autoOpenZenchefWidget ? { 'data-open': '2000' } : {})}
        />
      </div>
    </ErrorBoundary>
  );
}
