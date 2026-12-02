import { useState, useEffect } from 'react';
import defaultMenuJson from './menuData.json';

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

export const DEFAULT_MENU_DATA: FullMenu = defaultMenuJson as FullMenu;

export const MENU_STORAGE_KEY = 'abby_menu_data_v2';
export const MENU_UPDATED_EVENT = 'abby_menu_updated';

function cloneDefaultMenu(): FullMenu {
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
    return cloneDefaultMenu();
  }
  const p = partial as Partial<FullMenu>;
  return {
    midi: sanitizeMenuSection(p.midi),
    soir: sanitizeMenuSection(p.soir),
    boissons: sanitizeMenuSection(p.boissons),
    vins: sanitizeMenuSection(p.vins),
  };
}

/**
 * Charge les données depuis le localStorage, ou depuis menuData.json par défaut
 */
export function getMenuData(): FullMenu {
  if (typeof window === 'undefined') {
    return cloneDefaultMenu();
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

  return cloneDefaultMenu();
}

/**
 * Enregistre les données dans le localStorage et notifie l'application en direct
 */
export function saveMenuData(data: FullMenu): FullMenu {
  const sanitized = sanitizeMenuData(data);
  if (typeof window === 'undefined') return sanitized;

  try {
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(sanitized));
    window.dispatchEvent(new CustomEvent(MENU_UPDATED_EVENT, { detail: sanitized }));
  } catch (err) {
    console.error('Erreur sauvegarde localStorage menu:', err);
  }

  return sanitized;
}

/**
 * Réinitialise la carte avec menuData.json d'origine
 */
export function resetMenuData(): FullMenu {
  const fresh = cloneDefaultMenu();
  if (typeof window === 'undefined') return fresh;

  try {
    localStorage.removeItem(MENU_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(MENU_UPDATED_EVENT, { detail: fresh }));
  } catch (err) {
    console.error('Erreur réinitialisation localStorage menu:', err);
  }

  return fresh;
}

export function useMenuData(): FullMenu {
  const [menuData, setMenuData] = useState<FullMenu>(() => getMenuData());

  useEffect(() => {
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
