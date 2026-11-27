import React, { useState } from 'react';
import {
  SiteContent,
  DaySchedule,
  computeGoogleMapsStatus,
  formatDayHours,
  isValidRedirectUrl,
} from '../data/siteContent';
import {
  ExternalLink,
  AlertTriangle,
  Clock,
  MapPin,
  Link2,
  Home,
  BookOpen,
  UtensilsCrossed,
  Mail,
  Check,
} from 'lucide-react';

export type ContentSubTab =
  | 'hero'
  | 'hoursMap'
  | 'navLinks'
  | 'about'
  | 'menuChrome'
  | 'contact';

interface SiteContentAdminPanelProps {
  content: SiteContent;
  onChange: (updated: SiteContent) => void;
}

const SUB_TABS: Array<{
  id: ContentSubTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'hero', label: 'Accueil', icon: Home },
  { id: 'hoursMap', label: 'Horaires & Carte', icon: Clock },
  { id: 'navLinks', label: 'Navigation & Liens', icon: Link2 },
  { id: 'about', label: 'À propos', icon: BookOpen },
  { id: 'menuChrome', label: 'Menu (Habillage)', icon: UtensilsCrossed },
  { id: 'contact', label: 'Contact', icon: Mail },
];

export const SiteContentAdminPanel: React.FC<SiteContentAdminPanelProps> = ({
  content,
  onChange,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<ContentSubTab>('hero');

  const updateLinks = (field: keyof SiteContent['links'], value: string) => {
    onChange({
      ...content,
      links: { ...content.links, [field]: value },
    });
  };

  const updateNavbar = (field: keyof SiteContent['navbar'], value: string) => {
    onChange({
      ...content,
      navbar: { ...content.navbar, [field]: value },
    });
  };

  const updateHomeHero = (field: keyof SiteContent['homeHero'], value: string) => {
    onChange({
      ...content,
      homeHero: { ...content.homeHero, [field]: value },
    });
  };

  const updateHomeHoursMap = (
    field: Exclude<keyof SiteContent['homeHoursMap'], 'schedule'>,
    value: string
  ) => {
    onChange({
      ...content,
      homeHoursMap: { ...content.homeHoursMap, [field]: value },
    });
  };

  const updateDaySchedule = (
    dayIndex: number,
    patch: Partial<DaySchedule>
  ) => {
    onChange({
      ...content,
      homeHoursMap: {
        ...content.homeHoursMap,
        schedule: content.homeHoursMap.schedule.map((d) =>
          d.dayIndex === dayIndex ? { ...d, ...patch } : d
        ),
      },
    });
  };

  const updateAboutSection = (
    sectionId: string,
    field: 'title' | 'body',
    value: string
  ) => {
    onChange({
      ...content,
      about: {
        ...content.about,
        sections: content.about.sections.map((s) =>
          s.id === sectionId ? { ...s, [field]: value } : s
        ),
      },
    });
  };

  const updateAboutField = (
    field: 'closingTagline' | 'footerText',
    value: string
  ) => {
    onChange({
      ...content,
      about: { ...content.about, [field]: value },
    });
  };

  const updateMenuTabLabel = (
    tab: keyof SiteContent['menuChrome']['tabLabels'],
    value: string
  ) => {
    onChange({
      ...content,
      menuChrome: {
        ...content.menuChrome,
        tabLabels: {
          ...content.menuChrome.tabLabels,
          [tab]: value,
        },
      },
    });
  };

  const updateMenuFooter = (value: string) => {
    onChange({
      ...content,
      menuChrome: {
        ...content.menuChrome,
        footerText: value,
      },
    });
  };

  const updateContactModal = (
    field: keyof SiteContent['contactModal'],
    value: string
  ) => {
    onChange({
      ...content,
      contactModal: { ...content.contactModal, [field]: value },
    });
  };

  const liveStatusPreview = computeGoogleMapsStatus(content.homeHoursMap);

  const renderUrlInput = (
    label: string,
    value: string,
    onValueChange: (val: string) => void,
    helper: string
  ) => {
    const valid = isValidRedirectUrl(value);
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/75">
            {label}
          </label>
          {valid && (
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-sans tracking-wide text-white/70 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Tester le lien</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
        <input
          type="url"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder="https://..."
          className={`w-full bg-[#181818] border rounded-lg px-3.5 py-2.5 text-white font-mono text-xs sm:text-sm focus:outline-none transition-colors ${
            valid
              ? 'border-white/15 focus:border-[#FA6755]'
              : 'border-amber-400/70 focus:border-amber-400'
          }`}
        />
        {!valid ? (
          <p className="flex items-center gap-1.5 text-[11px] font-sans text-amber-300">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>
              Le lien doit commencer par https://, http:// ou / pour rediriger correctement.
            </span>
          </p>
        ) : (
          <p className="text-[11px] font-serif text-white/50">{helper}</p>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Sous-navigation par page / zone */}
      <div className="shrink-0 bg-[#202020] border-b border-white/10 px-4 sm:px-8 py-2.5 flex items-center justify-start md:justify-center gap-2 overflow-x-auto">
        {SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-lg font-sans text-xs tracking-[0.12em] uppercase font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-white text-black'
                  : 'text-white/70 hover:text-white hover:bg-white/5 border border-white/10'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Zone de contenu éditable */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 md:px-12 py-8 max-w-5xl w-full mx-auto space-y-8">
        {/* Bandeau rappel structure verrouillée */}
        <div className="border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-sans font-bold text-sm sm:text-base tracking-[0.14em] uppercase text-white">
              Édition à structure fixe
            </h2>
            <p className="font-serif text-xs sm:text-sm text-white/60 mt-0.5">
              Modifiez librement les textes, liens et horaires ci-dessous ; la mise en page du site reste strictement préservée.
            </p>
          </div>
        </div>

        {/* ================= 1. ACCUEIL (HERO) ================= */}
        {activeSubTab === 'hero' && (
          <section className="bg-[#252525] border border-white/10 rounded-xl p-5 sm:p-7 space-y-6">
            <div className="pb-3 border-b border-white/10">
              <h3 className="font-sans font-bold text-sm tracking-[0.14em] uppercase text-[#FA6755]">
                Page d'accueil — Écran d'ouverture
              </h3>
              <p className="font-serif text-xs text-white/60 mt-1">
                Textes affichés par-dessus la vidéo d'arrière-plan en plein écran.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Accroche principale — Ligne 1
                </label>
                <input
                  type="text"
                  value={content.homeHero.headlineLine1}
                  onChange={(e) => updateHomeHero('headlineLine1', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2.5 text-white font-serif text-sm focus:outline-none focus:border-[#FA6755]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Accroche principale — Ligne 2
                </label>
                <input
                  type="text"
                  value={content.homeHero.headlineLine2}
                  onChange={(e) => updateHomeHero('headlineLine2', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2.5 text-white font-serif text-sm focus:outline-none focus:border-[#FA6755]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Accroche principale — Ligne 3
                </label>
                <input
                  type="text"
                  value={content.homeHero.headlineLine3}
                  onChange={(e) => updateHomeHero('headlineLine3', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2.5 text-white font-serif text-sm focus:outline-none focus:border-[#FA6755]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Bouton principal
                </label>
                <input
                  type="text"
                  value={content.homeHero.ctaLabel}
                  onChange={(e) => updateHomeHero('ctaLabel', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Adresse sous le logo
                </label>
                <input
                  type="text"
                  value={content.homeHero.addressLine}
                  onChange={(e) => updateHomeHero('addressLine', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Texte indicateur de scroll
                </label>
                <input
                  type="text"
                  value={content.homeHero.scrollIndicatorLabel}
                  onChange={(e) => updateHomeHero('scrollIndicatorLabel', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              {renderUrlInput(
                'Lien de redirection du bouton « Réserver »',
                content.links.reservationUrl,
                (val) => updateLinks('reservationUrl', val),
                'Ce lien est également utilisé dans la barre de navigation et dans la section Horaires & Accès.'
              )}
            </div>
          </section>
        )}

        {/* ================= 2. HORAIRES & CARTE ================= */}
        {activeSubTab === 'hoursMap' && (
          <div className="space-y-8">
            {/* En-tête de section & labels de statut */}
            <section className="bg-[#252525] border border-white/10 rounded-xl p-5 sm:p-7 space-y-5">
              <div className="pb-3 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-sans font-bold text-sm tracking-[0.14em] uppercase text-[#FA6755]">
                    En-tête & Libellés de la section Horaires
                  </h3>
                </div>
                <div className="text-xs font-sans text-white/80 flex items-center gap-2">
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${
                      liveStatusPreview.isOpen ? 'bg-emerald-400' : 'bg-white/40'
                    }`}
                  />
                  <span>Aperçu statut en direct : {liveStatusPreview.text}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Titre de la section
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.sectionTitle}
                    onChange={(e) => updateHomeHoursMap('sectionTitle', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Sous-titre de la section
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.sectionSubtitle}
                    onChange={(e) => updateHomeHoursMap('sectionSubtitle', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-serif text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Titre carte horaires
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.hoursCardTitle}
                    onChange={(e) => updateHomeHoursMap('hoursCardTitle', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Mention jour en cours
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.todayLabel}
                    onChange={(e) => updateHomeHoursMap('todayLabel', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Préfixe « Ouvert »
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.openStatusPrefix}
                    onChange={(e) => updateHomeHoursMap('openStatusPrefix', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Mot « Fermé »
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.closedLabel}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange({
                        ...content,
                        homeHoursMap: {
                          ...content.homeHoursMap,
                          closedLabel: val,
                          closedStatusPrefix: val,
                        },
                      });
                    }}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
              </div>
            </section>

            {/* Grille des 7 jours style Google Maps */}
            <section className="bg-[#252525] border border-white/10 rounded-xl p-5 sm:p-7 space-y-4">
              <div className="pb-3 border-b border-white/10">
                <h3 className="font-sans font-bold text-sm tracking-[0.14em] uppercase text-[#FA6755]">
                  Horaires jour par jour (Format Google Maps)
                </h3>
                <p className="font-serif text-xs text-white/60 mt-1">
                  Laissez le Service 2 vide pour un service continu (ex. 12:00 à 23:00). Le statut d'ouverture en direct s'adapte automatiquement à ces créneaux.
                </p>
              </div>

              <div className="divide-y divide-white/10">
                {content.homeHoursMap.schedule.map((item) => (
                  <div
                    key={item.dayIndex}
                    className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                  >
                    <div className="flex items-center justify-between lg:w-56 shrink-0 gap-3">
                      <input
                        type="text"
                        value={item.day}
                        onChange={(e) =>
                          updateDaySchedule(item.dayIndex, { day: e.target.value })
                        }
                        aria-label={`Nom du jour ${item.day}`}
                        className="w-28 bg-[#181818] border border-white/10 rounded px-2.5 py-1.5 text-white font-sans font-semibold text-xs uppercase tracking-wider focus:outline-none focus:border-[#FA6755]"
                      />

                      <label className="inline-flex items-center gap-2 text-xs font-sans text-white/80 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={item.closed}
                          onChange={(e) =>
                            updateDaySchedule(item.dayIndex, { closed: e.target.checked })
                          }
                          className="accent-[#FA6755] w-4 h-4 rounded cursor-pointer"
                        />
                        <span>Fermé</span>
                      </label>
                    </div>

                    <div
                      className={`flex flex-wrap items-center gap-2 sm:gap-3 flex-1 ${
                        item.closed ? 'opacity-40 pointer-events-none' : ''
                      }`}
                    >
                      {/* Service 1 */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-sans uppercase tracking-wider text-white/50">
                          Service 1
                        </span>
                        <input
                          type="text"
                          value={item.slot1Open}
                          onChange={(e) =>
                            updateDaySchedule(item.dayIndex, { slot1Open: e.target.value })
                          }
                          placeholder="12:00"
                          className="w-16 bg-[#181818] border border-white/10 rounded px-2 py-1.5 text-white font-mono tabular-nums text-xs text-center focus:outline-none focus:border-[#FA6755]"
                        />
                        <span className="text-white/40 text-xs">–</span>
                        <input
                          type="text"
                          value={item.slot1Close}
                          onChange={(e) =>
                            updateDaySchedule(item.dayIndex, { slot1Close: e.target.value })
                          }
                          placeholder="14:30"
                          className="w-16 bg-[#181818] border border-white/10 rounded px-2 py-1.5 text-white font-mono tabular-nums text-xs text-center focus:outline-none focus:border-[#FA6755]"
                        />
                      </div>

                      {/* Service 2 */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-sans uppercase tracking-wider text-white/50">
                          Service 2
                        </span>
                        <input
                          type="text"
                          value={item.slot2Open}
                          onChange={(e) =>
                            updateDaySchedule(item.dayIndex, { slot2Open: e.target.value })
                          }
                          placeholder="19:30"
                          className="w-16 bg-[#181818] border border-white/10 rounded px-2 py-1.5 text-white font-mono tabular-nums text-xs text-center focus:outline-none focus:border-[#FA6755]"
                        />
                        <span className="text-white/40 text-xs">–</span>
                        <input
                          type="text"
                          value={item.slot2Close}
                          onChange={(e) =>
                            updateDaySchedule(item.dayIndex, { slot2Close: e.target.value })
                          }
                          placeholder="23:00"
                          className="w-16 bg-[#181818] border border-white/10 rounded px-2 py-1.5 text-white font-mono tabular-nums text-xs text-center focus:outline-none focus:border-[#FA6755]"
                        />
                      </div>
                    </div>

                    <div className="lg:w-48 lg:text-right font-mono tabular-nums text-xs text-white/75 shrink-0">
                      {formatDayHours(item, content.homeHoursMap.closedLabel)}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Adresse, Carte interactive & Liens de redirection */}
            <section className="bg-[#252525] border border-white/10 rounded-xl p-5 sm:p-7 space-y-5">
              <div className="pb-3 border-b border-white/10 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#FA6755]" />
                <h3 className="font-sans font-bold text-sm tracking-[0.14em] uppercase text-[#FA6755]">
                  Adresse, Carte Google Maps & Boutons
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Adresse affichée (bloc horaires)
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.addressTitle}
                    onChange={(e) => updateHomeHoursMap('addressTitle', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Stations de métro / Accès
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.metroInfo}
                    onChange={(e) => updateHomeHoursMap('metroInfo', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-serif text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Adresse recherchée sur la carte intégrée
                  </label>
                  <input
                    type="text"
                    value={content.links.mapsEmbedQuery}
                    onChange={(e) => updateLinks('mapsEmbedQuery', e.target.value)}
                    placeholder="36 Rue Condorcet, 75009 Paris"
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                  <p className="text-[11px] font-serif text-white/50 mt-1">
                    Définit le point centré dans l'iframe de carte interactive.
                  </p>
                </div>

                <div>
                  {renderUrlInput(
                    'Lien de redirection « Itinéraire Google »',
                    content.links.mapsDirectionsUrl,
                    (val) => updateLinks('mapsDirectionsUrl', val),
                    'Destination ouverte lorsque le visiteur clique sur Itinéraire.'
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t border-white/10">
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Titre bandeau carte
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.mapHeaderTitle}
                    onChange={(e) => updateHomeHoursMap('mapHeaderTitle', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Bouton itinéraire
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.directionsButtonLabel}
                    onChange={(e) => updateHomeHoursMap('directionsButtonLabel', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Badge carte (Titre)
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.mapBadgeTitle}
                    onChange={(e) => updateHomeHoursMap('mapBadgeTitle', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Badge carte (Sous-titre)
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.mapBadgeSubtitle}
                    onChange={(e) => updateHomeHoursMap('mapBadgeSubtitle', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-serif text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Bouton Réserver
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.reserveButtonLabel}
                    onChange={(e) => updateHomeHoursMap('reserveButtonLabel', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Bouton Contact
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.contactButtonLabel}
                    onChange={(e) => updateHomeHoursMap('contactButtonLabel', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Bouton Retour haut
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.backToTopLabel}
                    onChange={(e) => updateHomeHoursMap('backToTopLabel', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Texte pied de section
                  </label>
                  <input
                    type="text"
                    value={content.homeHoursMap.footerText}
                    onChange={(e) => updateHomeHoursMap('footerText', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ================= 3. NAVIGATION & LIENS GLOBAUX ================= */}
        {activeSubTab === 'navLinks' && (
          <div className="space-y-8">
            <section className="bg-[#252525] border border-white/10 rounded-xl p-5 sm:p-7 space-y-5">
              <div className="pb-3 border-b border-white/10">
                <h3 className="font-sans font-bold text-sm tracking-[0.14em] uppercase text-[#FA6755]">
                  Liens de redirection externes du site
                </h3>
                <p className="font-serif text-xs text-white/60 mt-1">
                  Ces URLs pilotent tous les boutons d'action (Navbar, Accueil, Horaires, Carte, Instagram).
                </p>
              </div>

              <div className="space-y-5">
                {renderUrlInput(
                  'Lien de réservation (Zenchef ou autre)',
                  content.links.reservationUrl,
                  (val) => updateLinks('reservationUrl', val),
                  'Utilisé sur BOOK A TABLE, RÉSERVER (mobile), Réserver une table (Accueil) et Réserver (Horaires).'
                )}

                {renderUrlInput(
                  'Lien Instagram officiel',
                  content.links.instagramUrl,
                  (val) => updateLinks('instagramUrl', val),
                  'Utilisé sur l’icône Instagram de la barre de navigation desktop et mobile.'
                )}

                {renderUrlInput(
                  'Lien d’itinéraire Google Maps',
                  content.links.mapsDirectionsUrl,
                  (val) => updateLinks('mapsDirectionsUrl', val),
                  'Utilisé sur le bouton Itinéraire Google de la carte interactive.'
                )}
              </div>
            </section>

            <section className="bg-[#252525] border border-white/10 rounded-xl p-5 sm:p-7 space-y-5">
              <div className="pb-3 border-b border-white/10">
                <h3 className="font-sans font-bold text-sm tracking-[0.14em] uppercase text-[#FA6755]">
                  Libellés de la barre de navigation (Desktop & Mobile)
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Lien À propos
                  </label>
                  <input
                    type="text"
                    value={content.navbar.aboutLabel}
                    onChange={(e) => updateNavbar('aboutLabel', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Lien Menu
                  </label>
                  <input
                    type="text"
                    value={content.navbar.menuLabel}
                    onChange={(e) => updateNavbar('menuLabel', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Lien Réserver (Desktop)
                  </label>
                  <input
                    type="text"
                    value={content.navbar.bookLabel}
                    onChange={(e) => updateNavbar('bookLabel', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Bouton Contact
                  </label>
                  <input
                    type="text"
                    value={content.navbar.contactLabel}
                    onChange={(e) => updateNavbar('contactLabel', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Bouton Réserver (Mobile)
                  </label>
                  <input
                    type="text"
                    value={content.navbar.mobileBookLabel}
                    onChange={(e) => updateNavbar('mobileBookLabel', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Handle Instagram (Mobile)
                  </label>
                  <input
                    type="text"
                    value={content.navbar.mobileInstagramHandle}
                    onChange={(e) => updateNavbar('mobileInstagramHandle', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Adresse dans le tiroir mobile
                </label>
                <input
                  type="text"
                  value={content.navbar.mobileAddress}
                  onChange={(e) => updateNavbar('mobileAddress', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                />
              </div>
            </section>
          </div>
        )}

        {/* ================= 4. À PROPOS ================= */}
        {activeSubTab === 'about' && (
          <section className="bg-[#252525] border border-white/10 rounded-xl p-5 sm:p-7 space-y-6">
            <div className="pb-3 border-b border-white/10">
              <h3 className="font-sans font-bold text-sm tracking-[0.14em] uppercase text-[#FA6755]">
                Page À propos — Textes éditoriaux
              </h3>
              <p className="font-serif text-xs text-white/60 mt-1">
                Les 4 chapitres sont fixes en structure ; leurs titres et textes sont entièrement modifiables.
              </p>
            </div>

            <div className="space-y-6 divide-y divide-white/10">
              {content.about.sections.map((sec, idx) => (
                <div key={sec.id} className={idx > 0 ? 'pt-6 space-y-3' : 'space-y-3'}>
                  <div>
                    <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                      Chapitre {idx + 1} — Titre
                    </label>
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) =>
                        updateAboutSection(sec.id, 'title', e.target.value)
                      }
                      className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-[#FA6755] font-sans font-bold text-sm tracking-wide focus:outline-none focus:border-[#FA6755]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                      Chapitre {idx + 1} — Paragraphe
                    </label>
                    <textarea
                      rows={3}
                      value={sec.body}
                      onChange={(e) =>
                        updateAboutSection(sec.id, 'body', e.target.value)
                      }
                      className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2.5 text-white font-serif text-sm leading-relaxed focus:outline-none focus:border-[#FA6755] resize-y"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-5 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Phrase de conclusion
                </label>
                <input
                  type="text"
                  value={content.about.closingTagline}
                  onChange={(e) => updateAboutField('closingTagline', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans font-bold text-sm focus:outline-none focus:border-[#FA6755]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Pied de page À propos
                </label>
                <input
                  type="text"
                  value={content.about.footerText}
                  onChange={(e) => updateAboutField('footerText', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                />
              </div>
            </div>
          </section>
        )}

        {/* ================= 5. MENU (HABILLAGE) ================= */}
        {activeSubTab === 'menuChrome' && (
          <section className="bg-[#252525] border border-white/10 rounded-xl p-5 sm:p-7 space-y-6">
            <div className="pb-3 border-b border-white/10">
              <h3 className="font-sans font-bold text-sm tracking-[0.14em] uppercase text-[#FA6755]">
                Page Menu — Onglets & Pied de page
              </h3>
              <p className="font-serif text-xs text-white/60 mt-1">
                Les plats, descriptions et prix restent gérés depuis le premier onglet « Menu & Carte ».
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {(['midi', 'soir', 'boissons', 'vins'] as const).map((tabKey) => (
                <div key={tabKey}>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Onglet {tabKey}
                  </label>
                  <input
                    type="text"
                    value={content.menuChrome.tabLabels[tabKey]}
                    onChange={(e) => updateMenuTabLabel(tabKey, e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
              ))}
            </div>

            <div className="pt-2">
              <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                Texte de pied de page Menu
              </label>
              <input
                type="text"
                value={content.menuChrome.footerText}
                onChange={(e) => updateMenuFooter(e.target.value)}
                className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
              />
            </div>
          </section>
        )}

        {/* ================= 6. CONTACT ================= */}
        {activeSubTab === 'contact' && (
          <section className="bg-[#252525] border border-white/10 rounded-xl p-5 sm:p-7 space-y-6">
            <div className="pb-3 border-b border-white/10">
              <h3 className="font-sans font-bold text-sm tracking-[0.14em] uppercase text-[#FA6755]">
                Modale Contact — Textes & Formulaire
              </h3>
              <p className="font-serif text-xs text-white/60 mt-1">
                Personnalisez les titres, intitulés de champs, exemples et messages de confirmation.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Titre de la fenêtre
                </label>
                <input
                  type="text"
                  value={content.contactModal.title}
                  onChange={(e) => updateContactModal('title', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans font-bold text-sm focus:outline-none focus:border-[#FA6755]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Phrase d'introduction
                </label>
                <textarea
                  rows={2}
                  value={content.contactModal.subtitle}
                  onChange={(e) => updateContactModal('subtitle', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3.5 py-2 text-white font-serif text-sm focus:outline-none focus:border-[#FA6755]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Label champ Nom
                </label>
                <input
                  type="text"
                  value={content.contactModal.nameLabel}
                  onChange={(e) => updateContactModal('nameLabel', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Exemple (placeholder) Nom
                </label>
                <input
                  type="text"
                  value={content.contactModal.namePlaceholder}
                  onChange={(e) => updateContactModal('namePlaceholder', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-serif text-xs focus:outline-none focus:border-[#FA6755]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Label champ E-mail
                </label>
                <input
                  type="text"
                  value={content.contactModal.emailLabel}
                  onChange={(e) => updateContactModal('emailLabel', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Exemple (placeholder) E-mail
                </label>
                <input
                  type="text"
                  value={content.contactModal.emailPlaceholder}
                  onChange={(e) => updateContactModal('emailPlaceholder', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-serif text-xs focus:outline-none focus:border-[#FA6755]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Label champ Téléphone
                </label>
                <input
                  type="text"
                  value={content.contactModal.phoneLabel}
                  onChange={(e) => updateContactModal('phoneLabel', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Exemple (placeholder) Téléphone
                </label>
                <input
                  type="text"
                  value={content.contactModal.phonePlaceholder}
                  onChange={(e) => updateContactModal('phonePlaceholder', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-serif text-xs focus:outline-none focus:border-[#FA6755]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Label champ Message
                </label>
                <input
                  type="text"
                  value={content.contactModal.messageLabel}
                  onChange={(e) => updateContactModal('messageLabel', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Exemple (placeholder) Message
                </label>
                <input
                  type="text"
                  value={content.contactModal.messagePlaceholder}
                  onChange={(e) => updateContactModal('messagePlaceholder', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-serif text-xs focus:outline-none focus:border-[#FA6755]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Bouton d'envoi
                </label>
                <input
                  type="text"
                  value={content.contactModal.submitButtonLabel}
                  onChange={(e) => updateContactModal('submitButtonLabel', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Texte pendant l'envoi
                </label>
                <input
                  type="text"
                  value={content.contactModal.submittingLabel}
                  onChange={(e) => updateContactModal('submittingLabel', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                  Message d'erreur
                </label>
                <input
                  type="text"
                  value={content.contactModal.errorMessage}
                  onChange={(e) => updateContactModal('errorMessage', e.target.value)}
                  className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-3">
              <p className="flex items-center gap-1.5 text-[11px] font-sans font-bold tracking-wider uppercase text-white/80">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Écran après envoi réussi</span>
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Titre de confirmation
                  </label>
                  <input
                    type="text"
                    value={content.contactModal.successTitle}
                    onChange={(e) => updateContactModal('successTitle', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Bouton de fermeture
                  </label>
                  <input
                    type="text"
                    value={content.contactModal.successCloseButtonLabel}
                    onChange={(e) =>
                      updateContactModal('successCloseButtonLabel', e.target.value)
                    }
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Message de confirmation — Ligne 1
                  </label>
                  <input
                    type="text"
                    value={content.contactModal.successLine1}
                    onChange={(e) => updateContactModal('successLine1', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-serif text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-sans font-semibold tracking-wider uppercase text-white/70 mb-1.5">
                    Message de confirmation — Ligne 2
                  </label>
                  <input
                    type="text"
                    value={content.contactModal.successLine2}
                    onChange={(e) => updateContactModal('successLine2', e.target.value)}
                    className="w-full bg-[#181818] border border-white/10 rounded-lg px-3 py-2 text-white font-serif text-xs focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default SiteContentAdminPanel;
