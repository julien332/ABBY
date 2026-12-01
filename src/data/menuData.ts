import { useState, useEffect } from 'react';
import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
}

export interface MenuCategory {
  id: string;
  title: string;
  subtitle?: string;
  items: MenuItem[];
}

export interface MenuSection {
  title: string;
  subtitle?: string;
  categories: MenuCategory[];
}

export interface FullMenu {
  midi: MenuSection;
  soir: MenuSection;
  boissons: MenuSection;
  vins: MenuSection;
}

/**
 * Squelette structurel neutre stocké dans Git (sans aucun plat ni prix).
 * Le menu complet est chargé dynamiquement depuis Firebase Firestore
 * (ou depuis menuData.local.json en développement local si présent).
 */
export const DEFAULT_MENU_DATA: FullMenu = {
  midi: {
    title: '',
    subtitle: '',
    categories: [],
  },
  soir: {
    title: '',
    subtitle: '',
    categories: [],
  },
  boissons: {
    title: '',
    subtitle: '',
    categories: [],
  },
  vins: {
    title: '',
    subtitle: '',
    categories: [],
  },
};

export const MENU_STORAGE_KEY = 'abby_menu_data';
export const MENU_UPDATED_EVENT = 'abby_menu_updated';
export const MENU_REMOTE_STATUS_EVENT = 'abby_menu_remote_status';

const MENU_COLLECTION = 'menu_data';
const MENU_DOC_ID = 'main';
const MENU_DOC_PATH = `${MENU_COLLECTION}/${MENU_DOC_ID}`;

const localSeedModules = import.meta.glob('./menuData.local.json', { eager: true }) as Record<
  string,
  { default?: Partial<FullMenu> }
>;

export interface MenuRemoteSyncStatus {
  loaded: boolean;
  exists: boolean;
}

let remoteMenuStatus: MenuRemoteSyncStatus = { loaded: false, exists: false };
let menuUnsubscribe: (() => void) | null = null;

function cloneSkeleton(): FullMenu {
  return JSON.parse(JSON.stringify(DEFAULT_MENU_DATA)) as FullMenu;
}

function asString(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
}

function sanitizeMenuSection(sec: unknown, fallbackTitle = ''): MenuSection {
  if (!sec || typeof sec !== 'object') {
    return { title: fallbackTitle, subtitle: '', categories: [] };
  }
  const s = sec as Partial<MenuSection>;
  const categories: MenuCategory[] = Array.isArray(s.categories)
    ? s.categories.map((cat, cIdx) => {
        const c = (cat && typeof cat === 'object' ? cat : {}) as Partial<MenuCategory>;
        const items: MenuItem[] = Array.isArray(c.items)
          ? c.items.map((item, iIdx) => {
              const it = (item && typeof item === 'object' ? item : {}) as Partial<MenuItem>;
              return {
                id: asString(it.id, `item-${cIdx}-${iIdx}`),
                name: asString(it.name, ''),
                description: asString(it.description, ''),
                price: asString(it.price, ''),
              };
            })
          : [];

        const normalizedCat: MenuCategory = {
          id: asString(c.id, `cat-${cIdx}`),
          title: asString(c.title, ''),
          items,
        };
        if (typeof c.subtitle === 'string') {
          normalizedCat.subtitle = c.subtitle;
        }
        return normalizedCat;
      })
    : [];

  return {
    title: asString(s.title, fallbackTitle),
    subtitle: asString(s.subtitle, ''),
    categories,
  };
}

export function sanitizeMenuData(partial: unknown): FullMenu {
  if (!partial || typeof partial !== 'object') {
    return cloneSkeleton();
  }
  const p = partial as Partial<FullMenu>;
  return {
    midi: sanitizeMenuSection(p.midi),
    soir: sanitizeMenuSection(p.soir),
    boissons: sanitizeMenuSection(p.boissons),
    vins: sanitizeMenuSection(p.vins),
  };
}

export function getLocalMenuSeed(): FullMenu | null {
  const firstMod = Object.values(localSeedModules)[0];
  if (firstMod && firstMod.default) {
    return sanitizeMenuData(firstMod.default);
  }
  return null;
}

/**
 * Charge les données depuis le localStorage, ou le seed local si présent, ou le squelette vide
 */
export function getMenuData(): FullMenu {
  if (typeof window === 'undefined') {
    return getLocalMenuSeed() ?? cloneSkeleton();
  }

  try {
    const raw = localStorage.getItem(MENU_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.midi && parsed.soir && parsed.boissons && parsed.vins) {
        return sanitizeMenuData(parsed);
      }
    }
  } catch (err) {
    console.error('Erreur lecture localStorage menu:', err);
  }

  return getLocalMenuSeed() ?? cloneSkeleton();
}

/**
 * Enregistre les données dans le localStorage et notifie l'application en direct
 */
export function saveMenuData(data: FullMenu): void {
  if (typeof window === 'undefined') return;

  try {
    const sanitized = sanitizeMenuData(data);
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(sanitized));
    window.dispatchEvent(new CustomEvent(MENU_UPDATED_EVENT, { detail: sanitized }));
  } catch (err) {
    console.error('Erreur sauvegarde localStorage menu:', err);
  }
}

/**
 * Réinitialise la carte avec le seed local (si présent) ou le squelette vide
 */
export function resetMenuData(): FullMenu {
  const fresh = getLocalMenuSeed() ?? cloneSkeleton();
  if (typeof window === 'undefined') return fresh;

  try {
    localStorage.removeItem(MENU_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(MENU_UPDATED_EVENT, { detail: fresh }));
  } catch (err) {
    console.error('Erreur réinitialisation localStorage menu:', err);
  }

  return fresh;
}

export function getRemoteMenuStatus(): MenuRemoteSyncStatus {
  return remoteMenuStatus;
}

export function initMenuDataSync(): void {
  if (typeof window === 'undefined' || menuUnsubscribe) return;

  const ref = doc(db, MENU_COLLECTION, MENU_DOC_ID);
  menuUnsubscribe = onSnapshot(
    ref,
    (snapshot) => {
      if (snapshot.exists()) {
        const sanitized = sanitizeMenuData(snapshot.data());
        remoteMenuStatus = { loaded: true, exists: true };
        saveMenuData(sanitized);
      } else {
        remoteMenuStatus = { loaded: true, exists: false };
      }
      window.dispatchEvent(
        new CustomEvent(MENU_REMOTE_STATUS_EVENT, { detail: remoteMenuStatus })
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, MENU_DOC_PATH);
    }
  );
}

export async function saveMenuDataToFirestore(data: FullMenu): Promise<FullMenu> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Authentification requise pour enregistrer le menu sur Firebase.');
  }

  const sanitized = sanitizeMenuData(data);
  const docRef = doc(db, MENU_COLLECTION, MENU_DOC_ID);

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
    saveMenuData(sanitized);
    remoteMenuStatus = { loaded: true, exists: true };
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(MENU_REMOTE_STATUS_EVENT, { detail: remoteMenuStatus })
      );
    }
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, MENU_DOC_PATH);
  }
}

export function useMenuData(): FullMenu {
  const [menuData, setMenuData] = useState<FullMenu>(() => getMenuData());

  useEffect(() => {
    initMenuDataSync();

    const handleMenuUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<FullMenu>;
      if (customEvent && customEvent.detail) {
        setMenuData(sanitizeMenuData(customEvent.detail));
      } else {
        setMenuData(getMenuData());
      }
    };

    window.addEventListener(MENU_UPDATED_EVENT, handleMenuUpdate);
    window.addEventListener('storage', handleMenuUpdate);

    return () => {
      window.removeEventListener(MENU_UPDATED_EVENT, handleMenuUpdate);
      window.removeEventListener('storage', handleMenuUpdate);
    };
  }, []);

  return menuData;
}
