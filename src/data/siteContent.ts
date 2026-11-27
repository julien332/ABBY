import { useState, useEffect } from 'react';

export interface DaySchedule {
  day: string;
  dayIndex: number; // 0 = Dimanche, 1 = Lundi, ..., 6 = Samedi
  closed: boolean;
  slot1Open: string;
  slot1Close: string;
  slot2Open: string;
  slot2Close: string;
}

export interface SiteLinks {
  reservationUrl: string;
  instagramUrl: string;
  mapsDirectionsUrl: string;
  mapsEmbedQuery: string;
}

export interface NavbarContent {
  aboutLabel: string;
  menuLabel: string;
  bookLabel: string;
  contactLabel: string;
  mobileBookLabel: string;
  mobileInstagramHandle: string;
  mobileAddress: string;
}

export interface HomeHeroContent {
  headlineLine1: string;
  headlineLine2: string;
  headlineLine3: string;
  ctaLabel: string;
  addressLine: string;
  scrollIndicatorLabel: string;
}

export interface HomeHoursMapContent {
  sectionTitle: string;
  sectionSubtitle: string;
  hoursCardTitle: string;
  todayLabel: string;
  closedLabel: string;
  openStatusPrefix: string;
  closedStatusPrefix: string;
  addressTitle: string;
  metroInfo: string;
  reserveButtonLabel: string;
  contactButtonLabel: string;
  mapHeaderTitle: string;
  directionsButtonLabel: string;
  mapBadgeTitle: string;
  mapBadgeSubtitle: string;
  footerText: string;
  backToTopLabel: string;
  schedule: DaySchedule[];
}

export interface AboutSectionContent {
  id: string;
  title: string;
  body: string;
}

export interface AboutContent {
  sections: AboutSectionContent[];
  closingTagline: string;
  footerText: string;
}

export interface MenuChromeContent {
  tabLabels: {
    midi: string;
    soir: string;
    boissons: string;
    vins: string;
  };
  footerText: string;
}

export interface ContactModalContent {
  title: string;
  subtitle: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  submitButtonLabel: string;
  submittingLabel: string;
  errorMessage: string;
  successTitle: string;
  successLine1: string;
  successLine2: string;
  successCloseButtonLabel: string;
}

export interface SiteContent {
  links: SiteLinks;
  navbar: NavbarContent;
  homeHero: HomeHeroContent;
  homeHoursMap: HomeHoursMapContent;
  about: AboutContent;
  menuChrome: MenuChromeContent;
  contactModal: ContactModalContent;
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  links: {
    reservationUrl: 'https://module.zenchef.com/fr/restaurant/abby-paris',
    instagramUrl: 'https://www.instagram.com/abbypastaparis/',
    mapsDirectionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=ABBY+36+Rue+Condorcet+75009+Paris',
    mapsEmbedQuery: '36 Rue Condorcet, 75009 Paris',
  },
  navbar: {
    aboutLabel: 'ABOUT',
    menuLabel: 'MENU',
    bookLabel: 'BOOK A TABLE',
    contactLabel: 'CONTACT',
    mobileBookLabel: 'RÉSERVER',
    mobileInstagramHandle: '@abbypastaparis',
    mobileAddress: '36 RUE CONDORCET, 75009 PARIS',
  },
  homeHero: {
    headlineLine1: 'Pâtes fraîches pétries et façonnées sur place chaque matin.',
    headlineLine2: "Produits d'exception, sauces explosives et recettes de saison.",
    headlineLine3: 'Les meilleures pâtes de Paris.',
    ctaLabel: 'Réserver une table',
    addressLine: '36 RUE CONDORCET, 75009 PARIS',
    scrollIndicatorLabel: 'Horaires & Plan',
  },
  homeHoursMap: {
    sectionTitle: 'HORAIRES & ACCÈS',
    sectionSubtitle: '36 Rue Condorcet, 75009 Paris · Façonné chaque matin sous vos yeux',
    hoursCardTitle: "Horaires d'ouverture",
    todayLabel: "(Aujourd'hui)",
    closedLabel: 'Fermé',
    openStatusPrefix: 'Ouvert',
    closedStatusPrefix: 'Fermé',
    addressTitle: '36 Rue Condorcet, 75009 Paris',
    metroInfo: 'Métro Anvers (Ligne 2) · Cadet & Poissonnière (Ligne 7)',
    reserveButtonLabel: 'Réserver',
    contactButtonLabel: 'Contact',
    mapHeaderTitle: 'ABBY · Paris 9e',
    directionsButtonLabel: 'Itinéraire Google',
    mapBadgeTitle: '36 RUE CONDORCET, 75009 PARIS',
    mapBadgeSubtitle: 'Pâtes fraîches chaque matin',
    footerText: 'ABBY PARIS · 36 RUE CONDORCET 75009 PARIS · RESTAURANT DE PÂTES FRAÎCHES',
    backToTopLabel: 'Retour en haut',
    schedule: [
      {
        day: 'Lundi',
        dayIndex: 1,
        closed: true,
        slot1Open: '12:00',
        slot1Close: '14:30',
        slot2Open: '19:30',
        slot2Close: '23:00',
      },
      {
        day: 'Mardi',
        dayIndex: 2,
        closed: false,
        slot1Open: '12:00',
        slot1Close: '14:30',
        slot2Open: '19:30',
        slot2Close: '23:00',
      },
      {
        day: 'Mercredi',
        dayIndex: 3,
        closed: false,
        slot1Open: '12:00',
        slot1Close: '14:30',
        slot2Open: '19:30',
        slot2Close: '23:00',
      },
      {
        day: 'Jeudi',
        dayIndex: 4,
        closed: false,
        slot1Open: '12:00',
        slot1Close: '14:30',
        slot2Open: '19:30',
        slot2Close: '23:00',
      },
      {
        day: 'Vendredi',
        dayIndex: 5,
        closed: false,
        slot1Open: '12:00',
        slot1Close: '14:30',
        slot2Open: '19:30',
        slot2Close: '23:00',
      },
      {
        day: 'Samedi',
        dayIndex: 6,
        closed: false,
        slot1Open: '12:00',
        slot1Close: '14:30',
        slot2Open: '19:30',
        slot2Close: '23:00',
      },
      {
        day: 'Dimanche',
        dayIndex: 0,
        closed: false,
        slot1Open: '12:00',
        slot1Close: '14:30',
        slot2Open: '19:30',
        slot2Close: '23:00',
      },
    ],
  },
  about: {
    sections: [
      {
        id: 'temple',
        title: 'LE TEMPLE DES PÂTES FRAÎCHES',
        body: 'Fondé par Geoffroy et Jacques, ABBY est né d’un rituel immuable : et si on poussait l’amour de la pâte fraîche jusqu’à la dévotion ? Loin du cérémonial guindé, nous célébrons une cuisine vibrante, solaire et décomplexée, où chaque assiette est pensée comme un petit acte de foi gustative.',
      },
      {
        id: 'artisanat',
        title: "L'ARTISANAT DU GESTE",
        body: "Nos pâtes sont façonnées à la main chaque matin sous vos yeux dans notre cuisine ouverte. Semoule de blé dur sélectionnée, tréfilage au bronze pour une texture rugueuse qui s'imprègne amoureusement des sauces, et œufs frais bio cassés un à un au comptoir.",
      },
      {
        id: 'ingredients',
        title: 'LES INGRÉDIENTS SACRÉS',
        body: "Ici, le parmesan Reggiano affiné est sacré et nos sauces mijotent des heures avec patience. Nos matières premières proviennent de terroirs d'exception, sans artifice : la pureté du produit brut et la générosité des grandes tablées de partage.",
      },
      {
        id: 'convertis',
        title: 'POUR TOUS LES CONVERTIS',
        body: 'Un sanctuaire chaleureux et accessible au 36 Rue Condorcet, dans le 9e arrondissement de Paris. Que ce soit pour un déjeuner réconfortant ou une célébration nocturne à la lueur des bougies, notre temple vous ouvre ses portes.',
      },
    ],
    closingTagline: 'VENEZ AFFAMÉ. REPARTEZ CONVERTI.',
    footerText: 'ABBY PARIS — 36 RUE CONDORCET, 75009',
  },
  menuChrome: {
    tabLabels: {
      midi: 'midi',
      soir: 'soir',
      boissons: 'boissons',
      vins: 'vins',
    },
    footerText: '36 RUE CONDORCET, 75009 PARIS · IN PASTA WE TRUST',
  },
  contactModal: {
    title: 'CONFESSIONS & REQUÊTES',
    subtitle:
      "Une question, une privatisation, une déclaration d'amour à notre carbonara ? Laissez-nous un message.",
    nameLabel: 'Nom / Prénom',
    namePlaceholder: 'Luigi Rossi',
    emailLabel: 'Adresse e-mail',
    emailPlaceholder: 'luigi@exemple.com',
    phoneLabel: 'Numéro de téléphone',
    phonePlaceholder: '06 12 34 56 78',
    messageLabel: 'Votre message',
    messagePlaceholder: 'Écrivez votre message ici...',
    submitButtonLabel: 'Envoyer le message',
    submittingLabel: 'Envoi en cours...',
    errorMessage: 'Une erreur est survenue. Veuillez réessayer.',
    successTitle: 'MESSAGE ENVOYÉ',
    successLine1: 'Vos prières ont bien été transmises au temple.',
    successLine2: 'Nous vous répondrons très vite.',
    successCloseButtonLabel: 'Retour au sanctuaire',
  },
};

export const SITE_CONTENT_STORAGE_KEY = 'abby_site_content_data_v1';
export const SITE_CONTENT_UPDATED_EVENT = 'abby-site-content-updated';

function cloneDefault(): SiteContent {
  return JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT)) as SiteContent;
}

/**
 * Fusionne proprement les données sauvegardées avec le schéma par défaut
 * pour garantir qu'aucune clé manquante ne puisse casser une vue.
 */
export function mergeSiteContent(partial: unknown): SiteContent {
  const base = cloneDefault();
  if (!partial || typeof partial !== 'object') return base;
  const p = partial as Partial<SiteContent>;

  if (p.links && typeof p.links === 'object') {
    base.links = { ...base.links, ...p.links };
  }
  if (p.navbar && typeof p.navbar === 'object') {
    base.navbar = { ...base.navbar, ...p.navbar };
  }
  if (p.homeHero && typeof p.homeHero === 'object') {
    base.homeHero = { ...base.homeHero, ...p.homeHero };
  }
  if (p.homeHoursMap && typeof p.homeHoursMap === 'object') {
    const incomingHours = p.homeHoursMap;
    base.homeHoursMap = {
      ...base.homeHoursMap,
      ...incomingHours,
      schedule: base.homeHoursMap.schedule.map((defaultDay, idx) => {
        const candidate = Array.isArray(incomingHours.schedule)
          ? incomingHours.schedule.find((d) => d && d.dayIndex === defaultDay.dayIndex) ||
            incomingHours.schedule[idx]
          : undefined;
        return candidate ? { ...defaultDay, ...candidate, dayIndex: defaultDay.dayIndex } : defaultDay;
      }),
    };
  }
  if (p.about && typeof p.about === 'object') {
    base.about = {
      ...base.about,
      ...p.about,
      sections: base.about.sections.map((defaultSec, idx) => {
        const candidate = Array.isArray(p.about?.sections)
          ? p.about.sections.find((s) => s && s.id === defaultSec.id) || p.about.sections[idx]
          : undefined;
        return candidate ? { ...defaultSec, ...candidate, id: defaultSec.id } : defaultSec;
      }),
    };
  }
  if (p.menuChrome && typeof p.menuChrome === 'object') {
    base.menuChrome = {
      ...base.menuChrome,
      ...p.menuChrome,
      tabLabels: {
        ...base.menuChrome.tabLabels,
        ...(p.menuChrome.tabLabels || {}),
      },
    };
  }
  if (p.contactModal && typeof p.contactModal === 'object') {
    base.contactModal = { ...base.contactModal, ...p.contactModal };
  }

  return base;
}

export function getSiteContent(): SiteContent {
  if (typeof window === 'undefined') return cloneDefault();

  try {
    const raw = localStorage.getItem(SITE_CONTENT_STORAGE_KEY);
    if (!raw) return cloneDefault();
    const parsed = JSON.parse(raw);
    return mergeSiteContent(parsed);
  } catch (err) {
    console.error('Erreur lecture localStorage siteContent:', err);
    return cloneDefault();
  }
}

export function saveSiteContent(data: SiteContent): void {
  if (typeof window === 'undefined') return;

  try {
    const sanitized = mergeSiteContent(data);
    localStorage.setItem(SITE_CONTENT_STORAGE_KEY, JSON.stringify(sanitized));
    window.dispatchEvent(new CustomEvent(SITE_CONTENT_UPDATED_EVENT, { detail: sanitized }));
  } catch (err) {
    console.error('Erreur sauvegarde localStorage siteContent:', err);
  }
}

export function resetSiteContent(): SiteContent {
  const fresh = cloneDefault();
  if (typeof window === 'undefined') return fresh;

  try {
    localStorage.removeItem(SITE_CONTENT_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(SITE_CONTENT_UPDATED_EVENT, { detail: fresh }));
  } catch (err) {
    console.error('Erreur réinitialisation localStorage siteContent:', err);
  }

  return fresh;
}

export function useSiteContent(): SiteContent {
  const [content, setContent] = useState<SiteContent>(() => getSiteContent());

  useEffect(() => {
    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<SiteContent>;
      if (customEvent && customEvent.detail) {
        setContent(mergeSiteContent(customEvent.detail));
      } else {
        setContent(getSiteContent());
      }
    };

    window.addEventListener(SITE_CONTENT_UPDATED_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener(SITE_CONTENT_UPDATED_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  return content;
}

/**
 * Formate les horaires d'un jour au format Google Maps (ex: "12:00–14:30, 19:30–23:00")
 */
export function formatDayHours(day: DaySchedule, closedLabel = 'Fermé'): string {
  if (day.closed) return closedLabel;

  const slots: string[] = [];
  if (day.slot1Open.trim() && day.slot1Close.trim()) {
    slots.push(`${day.slot1Open.trim()}–${day.slot1Close.trim()}`);
  }
  if (day.slot2Open.trim() && day.slot2Close.trim()) {
    slots.push(`${day.slot2Open.trim()}–${day.slot2Close.trim()}`);
  }

  return slots.length > 0 ? slots.join(', ') : closedLabel;
}

function parseMinutes(hhmm: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

function getParsedSlots(day: DaySchedule): Array<{ start: number; end: number; startStr: string; endStr: string }> {
  if (day.closed) return [];
  const list: Array<{ start: number; end: number; startStr: string; endStr: string }> = [];

  const s1 = parseMinutes(day.slot1Open);
  const e1 = parseMinutes(day.slot1Close);
  if (s1 !== null && e1 !== null && e1 > s1) {
    list.push({ start: s1, end: e1, startStr: day.slot1Open.trim(), endStr: day.slot1Close.trim() });
  }

  const s2 = parseMinutes(day.slot2Open);
  const e2 = parseMinutes(day.slot2Close);
  if (s2 !== null && e2 !== null && e2 > s2) {
    list.push({ start: s2, end: e2, startStr: day.slot2Open.trim(), endStr: day.slot2Close.trim() });
  }

  return list.sort((a, b) => a.start - b.start);
}

/**
 * Calcule le statut dynamique d'ouverture style Google Maps selon l'heure de Paris
 */
export function computeGoogleMapsStatus(hoursMap: HomeHoursMapContent): {
  isOpen: boolean;
  text: string;
} {
  const openPrefix = hoursMap.openStatusPrefix || 'Ouvert';
  const closedPrefix = hoursMap.closedStatusPrefix || 'Fermé';

  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Paris',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    }).formatToParts(now);

    const weekdayMap: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };

    const wdStr = parts.find((p) => p.type === 'weekday')?.value || 'Tue';
    const currentDayIndex = weekdayMap[wdStr] ?? now.getDay();
    const hour = parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10) % 24;
    const minute = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
    const totalMinutes = hour * 60 + minute;

    const todaySchedule = hoursMap.schedule.find((d) => d.dayIndex === currentDayIndex);
    if (todaySchedule) {
      const todaySlots = getParsedSlots(todaySchedule);
      for (const slot of todaySlots) {
        if (totalMinutes >= slot.start && totalMinutes < slot.end) {
          return { isOpen: true, text: `${openPrefix} ⋅ Ferme à ${slot.endStr}` };
        }
      }
      const nextSlotToday = todaySlots.find((slot) => slot.start > totalMinutes);
      if (nextSlotToday) {
        return { isOpen: false, text: `${closedPrefix} ⋅ Ouvre à ${nextSlotToday.startStr}` };
      }
    }

    for (let offset = 1; offset <= 7; offset++) {
      const targetIndex = (currentDayIndex + offset) % 7;
      const targetDay = hoursMap.schedule.find((d) => d.dayIndex === targetIndex);
      if (targetDay) {
        const slots = getParsedSlots(targetDay);
        if (slots.length > 0) {
          if (offset === 1) {
            return { isOpen: false, text: `${closedPrefix} ⋅ Ouvre demain à ${slots[0].startStr}` };
          }
          return {
            isOpen: false,
            text: `${closedPrefix} ⋅ Ouvre ${targetDay.day.toLowerCase()} à ${slots[0].startStr}`,
          };
        }
      }
    }

    return { isOpen: false, text: hoursMap.closedLabel || 'Fermé' };
  } catch {
    return { isOpen: true, text: `${openPrefix} ⋅ Ferme à 23:00` };
  }
}

export function getParisDayIndex(): number {
  try {
    const wd = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Paris',
      weekday: 'short',
    }).format(new Date());
    const map: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    return map[wd] ?? new Date().getDay();
  } catch {
    return new Date().getDay();
  }
}

export function isValidRedirectUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  );
}
