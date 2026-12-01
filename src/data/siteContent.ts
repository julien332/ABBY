import { useState, useEffect } from 'react';
import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';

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

/**
 * Squelette structurel neutre stocké dans Git (sans aucun texte éditorial ni donnée métier).
 * Les vrais textes, liens et horaires sont chargés dynamiquement depuis Firebase Firestore
 * (ou depuis siteContent.local.json en développement local si présent).
 */
export const DEFAULT_SITE_CONTENT: SiteContent = {
  links: {
    reservationUrl: '',
    instagramUrl: '',
    mapsDirectionsUrl: '',
    mapsEmbedQuery: '',
  },
  navbar: {
    aboutLabel: '',
    menuLabel: '',
    bookLabel: '',
    contactLabel: '',
    mobileBookLabel: '',
    mobileInstagramHandle: '',
    mobileAddress: '',
  },
  homeHero: {
    headlineLine1: '',
    headlineLine2: '',
    headlineLine3: '',
    ctaLabel: '',
    addressLine: '',
    scrollIndicatorLabel: '',
  },
  homeHoursMap: {
    sectionTitle: '',
    sectionSubtitle: '',
    hoursCardTitle: '',
    todayLabel: '',
    closedLabel: '',
    openStatusPrefix: '',
    closedStatusPrefix: '',
    addressTitle: '',
    metroInfo: '',
    reserveButtonLabel: '',
    contactButtonLabel: '',
    mapHeaderTitle: '',
    directionsButtonLabel: '',
    mapBadgeTitle: '',
    mapBadgeSubtitle: '',
    footerText: '',
    backToTopLabel: '',
    schedule: [
      { day: 'Lundi', dayIndex: 1, closed: true, slot1Open: '', slot1Close: '', slot2Open: '', slot2Close: '' },
      { day: 'Mardi', dayIndex: 2, closed: true, slot1Open: '', slot1Close: '', slot2Open: '', slot2Close: '' },
      { day: 'Mercredi', dayIndex: 3, closed: true, slot1Open: '', slot1Close: '', slot2Open: '', slot2Close: '' },
      { day: 'Jeudi', dayIndex: 4, closed: true, slot1Open: '', slot1Close: '', slot2Open: '', slot2Close: '' },
      { day: 'Vendredi', dayIndex: 5, closed: true, slot1Open: '', slot1Close: '', slot2Open: '', slot2Close: '' },
      { day: 'Samedi', dayIndex: 6, closed: true, slot1Open: '', slot1Close: '', slot2Open: '', slot2Close: '' },
      { day: 'Dimanche', dayIndex: 0, closed: true, slot1Open: '', slot1Close: '', slot2Open: '', slot2Close: '' },
    ],
  },
  about: {
    sections: [
      { id: 'temple', title: '', body: '' },
      { id: 'artisanat', title: '', body: '' },
      { id: 'ingredients', title: '', body: '' },
      { id: 'convertis', title: '', body: '' },
    ],
    closingTagline: '',
    footerText: '',
  },
  menuChrome: {
    tabLabels: {
      midi: 'midi',
      soir: 'soir',
      boissons: 'boissons',
      vins: 'vins',
    },
    footerText: '',
  },
  contactModal: {
    title: '',
    subtitle: '',
    nameLabel: '',
    namePlaceholder: '',
    emailLabel: '',
    emailPlaceholder: '',
    phoneLabel: '',
    phonePlaceholder: '',
    messageLabel: '',
    messagePlaceholder: '',
    submitButtonLabel: '',
    submittingLabel: '',
    errorMessage: '',
    successTitle: '',
    successLine1: '',
    successLine2: '',
    successCloseButtonLabel: '',
  },
};

export const SITE_CONTENT_STORAGE_KEY = 'abby_site_content_data_v1';
export const SITE_CONTENT_UPDATED_EVENT = 'abby-site-content-updated';
export const SITE_CONTENT_REMOTE_STATUS_EVENT = 'abby-site-content-remote-status';

const SITE_CONTENT_COLLECTION = 'site_content';
const SITE_CONTENT_DOC_ID = 'main';
const SITE_CONTENT_DOC_PATH = `${SITE_CONTENT_COLLECTION}/${SITE_CONTENT_DOC_ID}`;

const localSeedModules = import.meta.glob('./siteContent.local.json', { eager: true }) as Record<
  string,
  { default?: Partial<SiteContent> }
>;

export interface RemoteSyncStatus {
  loaded: boolean;
  exists: boolean;
}

let remoteStatus: RemoteSyncStatus = { loaded: false, exists: false };
let siteContentUnsubscribe: (() => void) | null = null;

function cloneSkeleton(): SiteContent {
  return JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT)) as SiteContent;
}

export function getLocalSiteContentSeed(): SiteContent | null {
  const firstMod = Object.values(localSeedModules)[0];
  if (firstMod && firstMod.default) {
    return mergeSiteContent(firstMod.default);
  }
  return null;
}

function asString(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
}

/**
 * Fusionne et assainit strictement les champs autorisés par le schéma Firestore
 * pour garantir zéro clé fantôme et aucune structure cassée.
 */
export function mergeSiteContent(partial: unknown): SiteContent {
  const base = cloneSkeleton();
  if (!partial || typeof partial !== 'object') return base;
  const p = partial as Partial<SiteContent>;

  if (p.links && typeof p.links === 'object') {
    base.links = {
      reservationUrl: asString(p.links.reservationUrl, base.links.reservationUrl),
      instagramUrl: asString(p.links.instagramUrl, base.links.instagramUrl),
      mapsDirectionsUrl: asString(p.links.mapsDirectionsUrl, base.links.mapsDirectionsUrl),
      mapsEmbedQuery: asString(p.links.mapsEmbedQuery, base.links.mapsEmbedQuery),
    };
  }

  if (p.navbar && typeof p.navbar === 'object') {
    base.navbar = {
      aboutLabel: asString(p.navbar.aboutLabel, base.navbar.aboutLabel),
      menuLabel: asString(p.navbar.menuLabel, base.navbar.menuLabel),
      bookLabel: asString(p.navbar.bookLabel, base.navbar.bookLabel),
      contactLabel: asString(p.navbar.contactLabel, base.navbar.contactLabel),
      mobileBookLabel: asString(p.navbar.mobileBookLabel, base.navbar.mobileBookLabel),
      mobileInstagramHandle: asString(p.navbar.mobileInstagramHandle, base.navbar.mobileInstagramHandle),
      mobileAddress: asString(p.navbar.mobileAddress, base.navbar.mobileAddress),
    };
  }

  if (p.homeHero && typeof p.homeHero === 'object') {
    base.homeHero = {
      headlineLine1: asString(p.homeHero.headlineLine1, base.homeHero.headlineLine1),
      headlineLine2: asString(p.homeHero.headlineLine2, base.homeHero.headlineLine2),
      headlineLine3: asString(p.homeHero.headlineLine3, base.homeHero.headlineLine3),
      ctaLabel: asString(p.homeHero.ctaLabel, base.homeHero.ctaLabel),
      addressLine: asString(p.homeHero.addressLine, base.homeHero.addressLine),
      scrollIndicatorLabel: asString(p.homeHero.scrollIndicatorLabel, base.homeHero.scrollIndicatorLabel),
    };
  }

  if (p.homeHoursMap && typeof p.homeHoursMap === 'object') {
    const hm = p.homeHoursMap;
    base.homeHoursMap = {
      sectionTitle: asString(hm.sectionTitle, base.homeHoursMap.sectionTitle),
      sectionSubtitle: asString(hm.sectionSubtitle, base.homeHoursMap.sectionSubtitle),
      hoursCardTitle: asString(hm.hoursCardTitle, base.homeHoursMap.hoursCardTitle),
      todayLabel: asString(hm.todayLabel, base.homeHoursMap.todayLabel),
      closedLabel: asString(hm.closedLabel, base.homeHoursMap.closedLabel),
      openStatusPrefix: asString(hm.openStatusPrefix, base.homeHoursMap.openStatusPrefix),
      closedStatusPrefix: asString(hm.closedStatusPrefix, base.homeHoursMap.closedStatusPrefix),
      addressTitle: asString(hm.addressTitle, base.homeHoursMap.addressTitle),
      metroInfo: asString(hm.metroInfo, base.homeHoursMap.metroInfo),
      reserveButtonLabel: asString(hm.reserveButtonLabel, base.homeHoursMap.reserveButtonLabel),
      contactButtonLabel: asString(hm.contactButtonLabel, base.homeHoursMap.contactButtonLabel),
      mapHeaderTitle: asString(hm.mapHeaderTitle, base.homeHoursMap.mapHeaderTitle),
      directionsButtonLabel: asString(hm.directionsButtonLabel, base.homeHoursMap.directionsButtonLabel),
      mapBadgeTitle: asString(hm.mapBadgeTitle, base.homeHoursMap.mapBadgeTitle),
      mapBadgeSubtitle: asString(hm.mapBadgeSubtitle, base.homeHoursMap.mapBadgeSubtitle),
      footerText: asString(hm.footerText, base.homeHoursMap.footerText),
      backToTopLabel: asString(hm.backToTopLabel, base.homeHoursMap.backToTopLabel),
      schedule: base.homeHoursMap.schedule.map((defaultDay, idx) => {
        const candidate = Array.isArray(hm.schedule)
          ? hm.schedule.find((d) => d && d.dayIndex === defaultDay.dayIndex) || hm.schedule[idx]
          : undefined;
        if (!candidate || typeof candidate !== 'object') return defaultDay;
        return {
          day: asString(candidate.day, defaultDay.day),
          dayIndex: defaultDay.dayIndex,
          closed: typeof candidate.closed === 'boolean' ? candidate.closed : defaultDay.closed,
          slot1Open: asString(candidate.slot1Open, defaultDay.slot1Open),
          slot1Close: asString(candidate.slot1Close, defaultDay.slot1Close),
          slot2Open: asString(candidate.slot2Open, defaultDay.slot2Open),
          slot2Close: asString(candidate.slot2Close, defaultDay.slot2Close),
        };
      }),
    };
  }

  if (p.about && typeof p.about === 'object') {
    base.about = {
      sections: base.about.sections.map((defaultSec, idx) => {
        const candidate = Array.isArray(p.about?.sections)
          ? p.about.sections.find((s) => s && s.id === defaultSec.id) || p.about.sections[idx]
          : undefined;
        if (!candidate || typeof candidate !== 'object') return defaultSec;
        return {
          id: defaultSec.id,
          title: asString(candidate.title, defaultSec.title),
          body: asString(candidate.body, defaultSec.body),
        };
      }),
      closingTagline: asString(p.about.closingTagline, base.about.closingTagline),
      footerText: asString(p.about.footerText, base.about.footerText),
    };
  }

  if (p.menuChrome && typeof p.menuChrome === 'object') {
    const tl = p.menuChrome.tabLabels || ({} as Partial<MenuChromeContent['tabLabels']>);
    base.menuChrome = {
      tabLabels: {
        midi: asString(tl.midi, base.menuChrome.tabLabels.midi),
        soir: asString(tl.soir, base.menuChrome.tabLabels.soir),
        boissons: asString(tl.boissons, base.menuChrome.tabLabels.boissons),
        vins: asString(tl.vins, base.menuChrome.tabLabels.vins),
      },
      footerText: asString(p.menuChrome.footerText, base.menuChrome.footerText),
    };
  }

  if (p.contactModal && typeof p.contactModal === 'object') {
    const cm = p.contactModal;
    base.contactModal = {
      title: asString(cm.title, base.contactModal.title),
      subtitle: asString(cm.subtitle, base.contactModal.subtitle),
      nameLabel: asString(cm.nameLabel, base.contactModal.nameLabel),
      namePlaceholder: asString(cm.namePlaceholder, base.contactModal.namePlaceholder),
      emailLabel: asString(cm.emailLabel, base.contactModal.emailLabel),
      emailPlaceholder: asString(cm.emailPlaceholder, base.contactModal.emailPlaceholder),
      phoneLabel: asString(cm.phoneLabel, base.contactModal.phoneLabel),
      phonePlaceholder: asString(cm.phonePlaceholder, base.contactModal.phonePlaceholder),
      messageLabel: asString(cm.messageLabel, base.contactModal.messageLabel),
      messagePlaceholder: asString(cm.messagePlaceholder, base.contactModal.messagePlaceholder),
      submitButtonLabel: asString(cm.submitButtonLabel, base.contactModal.submitButtonLabel),
      submittingLabel: asString(cm.submittingLabel, base.contactModal.submittingLabel),
      errorMessage: asString(cm.errorMessage, base.contactModal.errorMessage),
      successTitle: asString(cm.successTitle, base.contactModal.successTitle),
      successLine1: asString(cm.successLine1, base.contactModal.successLine1),
      successLine2: asString(cm.successLine2, base.contactModal.successLine2),
      successCloseButtonLabel: asString(
        cm.successCloseButtonLabel,
        base.contactModal.successCloseButtonLabel
      ),
    };
  }

  return base;
}

export function getSiteContent(): SiteContent {
  if (typeof window === 'undefined') {
    return getLocalSiteContentSeed() ?? cloneSkeleton();
  }

  try {
    const raw = localStorage.getItem(SITE_CONTENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return mergeSiteContent(parsed);
    }
  } catch (err) {
    console.error('Erreur lecture localStorage siteContent:', err);
  }

  return getLocalSiteContentSeed() ?? cloneSkeleton();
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
  const fresh = getLocalSiteContentSeed() ?? cloneSkeleton();
  if (typeof window === 'undefined') return fresh;

  try {
    localStorage.removeItem(SITE_CONTENT_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(SITE_CONTENT_UPDATED_EVENT, { detail: fresh }));
  } catch (err) {
    console.error('Erreur réinitialisation localStorage siteContent:', err);
  }

  return fresh;
}

export function getRemoteSiteContentStatus(): RemoteSyncStatus {
  return remoteStatus;
}

export function initSiteContentSync(): void {
  if (typeof window === 'undefined' || siteContentUnsubscribe) return;

  const ref = doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID);
  siteContentUnsubscribe = onSnapshot(
    ref,
    (snapshot) => {
      if (snapshot.exists()) {
        const sanitized = mergeSiteContent(snapshot.data());
        remoteStatus = { loaded: true, exists: true };
        saveSiteContent(sanitized);
      } else {
        remoteStatus = { loaded: true, exists: false };
      }
      window.dispatchEvent(
        new CustomEvent(SITE_CONTENT_REMOTE_STATUS_EVENT, { detail: remoteStatus })
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, SITE_CONTENT_DOC_PATH);
    }
  );
}

export async function saveSiteContentToFirestore(data: SiteContent): Promise<SiteContent> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Authentification requise pour enregistrer sur Firebase.');
  }

  const sanitized = mergeSiteContent(data);
  const docRef = doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID);

  try {
    await runTransaction(db, async (tx) => {
      const existingSnap = await tx.get(docRef);
      if (!existingSnap.exists()) {
        tx.set(docRef, {
          ...sanitized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: currentUser.uid,
        });
      } else {
        const existingData = existingSnap.data();
        tx.set(docRef, {
          ...sanitized,
          createdAt: existingData.createdAt ?? serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: currentUser.uid,
        });
      }
    });
    saveSiteContent(sanitized);
    remoteStatus = { loaded: true, exists: true };
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(SITE_CONTENT_REMOTE_STATUS_EVENT, { detail: remoteStatus })
      );
    }
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, SITE_CONTENT_DOC_PATH);
  }
}

export function useSiteContent(): SiteContent {
  const [content, setContent] = useState<SiteContent>(() => getSiteContent());

  useEffect(() => {
    initSiteContentSync();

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
  const label = closedLabel || 'Fermé';
  if (day.closed) return label;

  const slots: string[] = [];
  if (day.slot1Open.trim() && day.slot1Close.trim()) {
    slots.push(`${day.slot1Open.trim()}–${day.slot1Close.trim()}`);
  }
  if (day.slot2Open.trim() && day.slot2Close.trim()) {
    slots.push(`${day.slot2Open.trim()}–${day.slot2Close.trim()}`);
  }

  return slots.length > 0 ? slots.join(', ') : label;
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
    return { isOpen: false, text: hoursMap.closedLabel || 'Fermé' };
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
