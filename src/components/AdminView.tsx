import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  auth,
  googleProvider,
  checkUserIsAdmin,
  BOOTSTRAP_ADMIN_EMAIL,
} from '../firebase';
import {
  FullMenu,
  MenuItem,
  MenuCategory,
  getMenuData,
  saveMenuDataToFirestore,
  resetMenuData,
  sanitizeMenuData,
  getRemoteMenuStatus,
  MENU_UPDATED_EVENT,
  MENU_REMOTE_STATUS_EVENT,
} from '../data/menuData';
import {
  SiteContent,
  getSiteContent,
  saveSiteContentToFirestore,
  resetSiteContent,
  mergeSiteContent,
  getRemoteSiteContentStatus,
  SITE_CONTENT_UPDATED_EVENT,
  SITE_CONTENT_REMOTE_STATUS_EVENT,
} from '../data/siteContent';
import { SiteContentAdminPanel } from './SiteContentAdminPanel';
import {
  Lock,
  Unlock,
  Save,
  RotateCcw,
  Copy,
  Upload,
  Plus,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Eye,
  LogOut,
  CloudUpload,
  Loader2,
} from 'lucide-react';

interface AdminViewProps {
  onClose: () => void;
}

type TabKey = 'midi' | 'soir' | 'boissons' | 'vins';
type AdminMode = 'menu' | 'content';
type AuthStatus = 'loading' | 'signed_out' | 'unauthorized' | 'authorized';

export const AdminView: React.FC<AdminViewProps> = ({ onClose }) => {
  // 1. Authentification Google Firebase
  const [authStatus, setAuthStatus] = useState<AuthStatus>('loading');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // 2. Mode d'édition ('menu' ou 'content') & données
  const [adminMode, setAdminMode] = useState<AdminMode>('menu');
  const [menu, setMenu] = useState<FullMenu>(() => getMenuData());
  const [siteContent, setSiteContent] = useState<SiteContent>(() => getSiteContent());
  const [activeTab, setActiveTab] = useState<TabKey>('soir');
  const [menuDirty, setMenuDirty] = useState(false);
  const [contentDirty, setContentDirty] = useState(false);

  // Statut de présence des documents dans Firebase Firestore
  const [remoteMenuExists, setRemoteMenuExists] = useState<boolean>(
    () => getRemoteMenuStatus().exists
  );
  const [remoteMenuLoaded, setRemoteMenuLoaded] = useState<boolean>(
    () => getRemoteMenuStatus().loaded
  );
  const [remoteContentExists, setRemoteContentExists] = useState<boolean>(
    () => getRemoteSiteContentStatus().exists
  );
  const [remoteContentLoaded, setRemoteContentLoaded] = useState<boolean>(
    () => getRemoteSiteContentStatus().loaded
  );

  // 3. Feedbacks visuels et modales
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  // Écoute de l'état d'authentification Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthError(null);

      if (!user) {
        setAuthStatus('signed_out');
        return;
      }

      try {
        const isAdmin = await checkUserIsAdmin(user);
        setAuthStatus(isAdmin ? 'authorized' : 'unauthorized');
      } catch (err) {
        console.error('Erreur vérification droits admin:', err);
        setAuthStatus('unauthorized');
      }
    });

    return () => unsubscribe();
  }, []);

  // Synchronisation en direct avec les snapshots Firestore tant qu'il n'y a pas d'édition locale non sauvegardée
  useEffect(() => {
    const handleMenuRemoteUpdate = () => {
      if (!menuDirty) {
        setMenu(getMenuData());
      }
    };
    const handleContentRemoteUpdate = () => {
      if (!contentDirty) {
        setSiteContent(getSiteContent());
      }
    };
    const handleMenuRemoteStatus = () => {
      const st = getRemoteMenuStatus();
      setRemoteMenuLoaded(st.loaded);
      setRemoteMenuExists(st.exists);
    };
    const handleContentRemoteStatus = () => {
      const st = getRemoteSiteContentStatus();
      setRemoteContentLoaded(st.loaded);
      setRemoteContentExists(st.exists);
    };

    window.addEventListener(MENU_UPDATED_EVENT, handleMenuRemoteUpdate);
    window.addEventListener(SITE_CONTENT_UPDATED_EVENT, handleContentRemoteUpdate);
    window.addEventListener(MENU_REMOTE_STATUS_EVENT, handleMenuRemoteStatus);
    window.addEventListener(SITE_CONTENT_REMOTE_STATUS_EVENT, handleContentRemoteStatus);

    return () => {
      window.removeEventListener(MENU_UPDATED_EVENT, handleMenuRemoteUpdate);
      window.removeEventListener(SITE_CONTENT_UPDATED_EVENT, handleContentRemoteUpdate);
      window.removeEventListener(MENU_REMOTE_STATUS_EVENT, handleMenuRemoteStatus);
      window.removeEventListener(SITE_CONTENT_REMOTE_STATUS_EVENT, handleContentRemoteStatus);
    };
  }, [menuDirty, contentDirty]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Erreur connexion Google:', err);
      setAuthError(
        'Connexion Google annulée ou bloquée par le navigateur. Autorisez les fenêtres pop-up et réessayez.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setAuthStatus('signed_out');
      setSaveError(null);
    } catch (err) {
      console.error('Erreur déconnexion:', err);
    }
  };

  // Mettre à jour un champ d'un plat
  const handleItemChange = (
    categoryIndex: number,
    itemIndex: number,
    field: keyof MenuItem,
    value: string
  ) => {
    setMenu((prev) => {
      const updated = JSON.parse(JSON.stringify(prev)) as FullMenu;
      const currentSection = updated[activeTab];
      const targetCategory = currentSection.categories[categoryIndex];
      if (targetCategory && targetCategory.items[itemIndex]) {
        targetCategory.items[itemIndex][field] = value;
      }
      return updated;
    });
    setMenuDirty(true);
    setSaveSuccess(false);
    setSaveError(null);
  };

  // Supprimer un plat
  const handleDeleteItem = (categoryIndex: number, itemIndex: number) => {
    setMenu((prev) => {
      const updated = JSON.parse(JSON.stringify(prev)) as FullMenu;
      const currentSection = updated[activeTab];
      const targetCategory = currentSection.categories[categoryIndex];
      if (targetCategory) {
        targetCategory.items.splice(itemIndex, 1);
      }
      return updated;
    });
    setMenuDirty(true);
    setSaveSuccess(false);
    setSaveError(null);
  };

  // Ajouter un plat dans une catégorie
  const handleAddItem = (categoryIndex: number) => {
    const newItem: MenuItem = {
      id: `${activeTab}-${Date.now()}`,
      name: 'NOUVEAU PLAT',
      description: 'Description des ingrédients et de la préparation...',
      price: '18',
    };

    setMenu((prev) => {
      const updated = JSON.parse(JSON.stringify(prev)) as FullMenu;
      const currentSection = updated[activeTab];
      const targetCategory = currentSection.categories[categoryIndex];
      if (targetCategory) {
        targetCategory.items.push(newItem);
      }
      return updated;
    });
    setMenuDirty(true);
    setSaveSuccess(false);
    setSaveError(null);
  };

  // Sauvegarder directement sur Firebase Firestore selon le mode actif
  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      if (adminMode === 'menu') {
        const saved = await saveMenuDataToFirestore(menu);
        setMenu(saved);
        setMenuDirty(false);
      } else {
        const saved = await saveSiteContentToFirestore(siteContent);
        setSiteContent(saved);
        setContentDirty(false);
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err) {
      console.error('Erreur enregistrement Firebase:', err);
      setSaveError(
        err instanceof Error
          ? "Échec de l'enregistrement sur Firebase. Vérifiez votre connexion et vos droits."
          : "Échec de l'enregistrement sur Firebase."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Publier en 1 clic le menu + tous les textes sur Firebase (utile à la toute première mise en ligne)
  const handlePublishAllToFirebase = async () => {
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const [savedMenu, savedContent] = await Promise.all([
        saveMenuDataToFirestore(menu),
        saveSiteContentToFirestore(siteContent),
      ]);
      setMenu(savedMenu);
      setSiteContent(savedContent);
      setMenuDirty(false);
      setContentDirty(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err) {
      console.error('Erreur publication initiale Firebase:', err);
      setSaveError(
        "Impossible de publier sur Firebase. Vérifiez que votre compte Google est autorisé."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Réinitialiser les données du mode actif (et synchroniser sur Firestore)
  const handleConfirmReset = async () => {
    setIsSaving(true);
    setSaveError(null);
    try {
      if (adminMode === 'menu') {
        const fresh = resetMenuData();
        const saved = await saveMenuDataToFirestore(fresh);
        setMenu(saved);
        setMenuDirty(false);
      } else {
        const fresh = resetSiteContent();
        const saved = await saveSiteContentToFirestore(fresh);
        setSiteContent(saved);
        setContentDirty(false);
      }
      setResetModalOpen(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err) {
      console.error('Erreur réinitialisation Firebase:', err);
      setSaveError("Impossible de réinitialiser les données dans Firebase.");
      setResetModalOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  // Exporter en JSON selon le mode actif
  const handleExportJson = async () => {
    try {
      const payload = adminMode === 'menu' ? menu : siteContent;
      const jsonStr = JSON.stringify(payload, null, 2);
      await navigator.clipboard.writeText(jsonStr);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    } catch (err) {
      console.error('Erreur lors de la copie du JSON:', err);
    }
  };

  // Importer depuis JSON selon le mode actif et publier sur Firebase
  const handleConfirmImport = async () => {
    setImportError(null);
    try {
      const parsed = JSON.parse(importJsonText);
      if (adminMode === 'menu') {
        if (!parsed || !parsed.midi || !parsed.soir || !parsed.boissons || !parsed.vins) {
          setImportError(
            'Format JSON invalide pour le menu (sections midi, soir, boissons ou vins manquantes).'
          );
          return;
        }
        setIsSaving(true);
        const saved = await saveMenuDataToFirestore(sanitizeMenuData(parsed));
        setMenu(saved);
        setMenuDirty(false);
      } else {
        if (!parsed || typeof parsed !== 'object' || (!parsed.homeHero && !parsed.links && !parsed.homeHoursMap)) {
          setImportError('Format JSON invalide pour le contenu du site.');
          return;
        }
        setIsSaving(true);
        const merged = mergeSiteContent(parsed);
        const saved = await saveSiteContentToFirestore(merged);
        setSiteContent(saved);
        setContentDirty(false);
      }
      setImportModalOpen(false);
      setImportJsonText('');
      setImportSuccess(true);
      setTimeout(() => setImportSuccess(false), 3500);
    } catch (err) {
      if (err instanceof SyntaxError) {
        setImportError('JSON invalide : vérifiez la syntaxe avant d’importer.');
      } else {
        setImportError("Échec de l'enregistrement du JSON importé dans Firebase.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  // ==========================================
  // ÉCRAN 1 : AUTHENTIFICATION GOOGLE ADMIN
  // ==========================================
  if (authStatus !== 'authorized') {
    return (
      <div className="fixed inset-0 z-[200] bg-[#1a1a1a] flex items-center justify-center p-4 sm:p-6 text-[#D9D9D9] select-none">
        <div className="relative w-full max-w-md bg-[#252525] border border-white/10 rounded-2xl p-8 sm:p-10 shadow-2xl text-center">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-white/50 hover:text-white transition-colors cursor-pointer"
            title="Quitter et revenir au site"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-14 h-14 mx-auto mb-6 rounded-full bg-[#966EA3]/20 flex items-center justify-center text-[#FA6755] border border-[#FA6755]/30">
            <Lock className="w-7 h-7" />
          </div>

          <h2 className="font-sans font-bold text-lg sm:text-xl tracking-[0.16em] uppercase text-[#FA6755] mb-2">
            GRIMOIRE D'ADMINISTRATION
          </h2>

          <p className="font-serif text-sm text-[#D9D9D9]/80 mb-6 leading-relaxed">
            Connectez-vous avec votre compte Google administrateur pour modifier la carte, les textes, liens et horaires en direct dans Firebase.
          </p>

          {authStatus === 'loading' ? (
            <div className="py-6 flex flex-col items-center gap-3 text-white/70">
              <Loader2 className="w-6 h-6 animate-spin text-[#FA6755]" />
              <span className="font-sans text-xs tracking-widest uppercase">
                Vérification de session...
              </span>
            </div>
          ) : authStatus === 'unauthorized' ? (
            <div className="space-y-4">
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-xs font-sans text-red-200 space-y-1">
                <div className="flex items-center justify-center gap-2 font-bold uppercase tracking-wider text-red-300">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Accès non autorisé</span>
                </div>
                <p className="text-white/75 pt-1">
                  Compte connecté : <span className="font-mono">{currentUser?.email || 'inconnu'}</span>
                </p>
                <p className="text-white/55">
                  Utilisez le compte administrateur ({BOOTSTRAP_ADMIN_EMAIL}).
                </p>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="w-full bg-[#FA6755] hover:bg-[#e14e3b] disabled:opacity-60 text-white font-sans font-bold text-xs tracking-[0.16em] uppercase py-3.5 rounded-lg transition-colors cursor-pointer shadow-lg"
              >
                Changer de compte Google
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full border border-white/15 hover:bg-white/5 text-white/75 font-sans text-xs tracking-wider uppercase py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                Se déconnecter
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {authError && (
                <div className="flex items-center justify-center gap-2 text-xs font-sans text-[#FA6755]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="w-full bg-[#FA6755] hover:bg-[#e14e3b] disabled:opacity-60 text-white font-sans font-bold text-xs tracking-[0.18em] uppercase py-3.5 rounded-lg transition-colors cursor-pointer shadow-lg flex items-center justify-center gap-2"
              >
                {isSigningIn && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Se connecter avec Google</span>
              </button>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-sans tracking-widest uppercase text-white/50 hover:text-white transition-colors cursor-pointer"
            >
              ← Retour au sanctuaire
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // ÉCRAN 2 : DASHBOARD COMPLET D'ÉDITION
  // ==========================================
  const currentSection = menu[activeTab];
  const needsInitialPublish =
    (remoteMenuLoaded && !remoteMenuExists) || (remoteContentLoaded && !remoteContentExists);

  return (
    <div className="fixed inset-0 z-[200] bg-[#1e1e1e] text-[#D9D9D9] flex flex-col overflow-hidden">
      {/* 1. BARRE SUPÉRIEURE DE NAVIGATION ET ACTIONS */}
      <header className="shrink-0 bg-[#252525] border-b border-white/10 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 z-20">
        {/* Titre & Sélecteur d'espace de travail */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#966EA3]/20 flex items-center justify-center text-[#FA6755]">
              <Unlock className="w-4 h-4" />
            </div>
            <div>
              <h1 className="font-sans font-bold text-xs sm:text-sm tracking-[0.16em] uppercase text-white">
                {adminMode === 'menu' ? 'ADMINISTRATION DU MENU' : 'TEXTES, LIENS & HORAIRES'}
              </h1>
              <p className="text-[11px] font-serif text-white/60">
                Synchronisé avec Firebase ({currentUser?.email})
              </p>
            </div>
          </div>

          {/* Bascule Menu & Carte | Textes, Liens & Horaires */}
          <div className="inline-flex items-center p-1 rounded-lg bg-[#1a1a1a] border border-white/10">
            <button
              type="button"
              onClick={() => {
                setAdminMode('menu');
                setSaveSuccess(false);
                setSaveError(null);
              }}
              className={`px-3.5 py-1.5 rounded-md font-sans text-xs font-semibold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                adminMode === 'menu'
                  ? 'bg-[#FA6755] text-white'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              Menu &amp; Carte
            </button>
            <button
              type="button"
              onClick={() => {
                setAdminMode('content');
                setSaveSuccess(false);
                setSaveError(null);
              }}
              className={`px-3.5 py-1.5 rounded-md font-sans text-xs font-semibold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                adminMode === 'content'
                  ? 'bg-[#FA6755] text-white'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              Textes, Liens &amp; Horaires
            </button>
          </div>
        </div>

        {/* Boutons d'actions globales */}
        <div className="flex items-center flex-wrap gap-2 sm:gap-3">
          {/* Enregistrer */}
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FA6755] hover:bg-[#e14e3b] disabled:opacity-60 text-white font-sans font-bold text-xs tracking-[0.14em] uppercase transition-all shadow-md cursor-pointer whitespace-nowrap shrink-0"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{isSaving ? 'Enregistrement...' : 'Enregistrer'}</span>
          </button>

          {/* Exporter JSON */}
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-white font-sans text-xs tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Copier le JSON complet dans le presse-papier"
          >
            <Copy className="w-3.5 h-3.5 text-[#966EA3]" />
            <span className="hidden sm:inline">Exporter JSON</span>
          </button>

          {/* Importer JSON */}
          <button
            type="button"
            onClick={() => {
              setImportError(null);
              setImportJsonText('');
              setImportModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-white font-sans text-xs tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Importer une configuration JSON sauvegardée"
          >
            <Upload className="w-3.5 h-3.5 text-white/75" />
            <span className="hidden md:inline">Importer JSON</span>
          </button>

          {/* Réinitialiser */}
          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/15 bg-white/5 hover:bg-red-500/20 hover:border-red-500/40 text-white/80 hover:text-red-400 font-sans text-xs tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title={
              adminMode === 'menu'
                ? 'Rétablir la carte d’origine'
                : 'Rétablir les textes, liens et horaires d’origine'
            }
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Réinitialiser</span>
          </button>

          {/* Déconnexion */}
          <button
            type="button"
            onClick={handleLogout}
            className="p-2 text-white/60 hover:text-white transition-colors cursor-pointer"
            title="Se déconnecter"
          >
            <LogOut className="w-4 h-4" />
          </button>

          {/* Fermer et voir le site */}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-sans text-xs tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Voir le site</span>
          </button>
        </div>
      </header>

      {/* BANNIÈRE INITIALISATION FIRESTORE (SI BASE CLOUD ENCORE VIDE) */}
      {needsInitialPublish && (
        <div className="bg-[#966EA3]/25 border-b border-[#966EA3]/40 text-white px-4 sm:px-8 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-3 z-10">
          <div className="flex items-center gap-2 text-xs font-sans">
            <CloudUpload className="w-4 h-4 text-[#FA6755] shrink-0" />
            <span>
              Base cloud Firebase prête : publiez vos textes et votre menu pour les rendre accessibles en ligne hors GitHub.
            </span>
          </div>
          <button
            type="button"
            onClick={handlePublishAllToFirebase}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#FA6755] hover:bg-[#e14e3b] disabled:opacity-60 text-white font-sans font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <CloudUpload className="w-3.5 h-3.5" />
            <span>Publier tout sur Firebase</span>
          </button>
        </div>
      )}

      {/* BANNIÈRES DE SUCCÈS / ERREUR (TOAST) */}
      {saveError && (
        <div className="bg-red-600/90 text-white text-xs font-sans tracking-wider py-2 px-4 text-center flex items-center justify-center gap-2 z-10 shadow-md">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {saveSuccess && (
        <div className="bg-emerald-600/90 text-white text-xs font-sans tracking-widest uppercase py-2 px-4 text-center flex items-center justify-center gap-2 animate-fadeIn z-10 shadow-md">
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {adminMode === 'menu'
              ? 'Menu enregistré sur Firebase ! Le site en ligne est à jour.'
              : 'Textes, liens et horaires enregistrés sur Firebase ! Le site en ligne est à jour.'}
          </span>
        </div>
      )}

      {copySuccess && (
        <div className="bg-[#966EA3] text-white text-xs font-sans tracking-widest uppercase py-2 px-4 text-center flex items-center justify-center gap-2 animate-fadeIn z-10 shadow-md">
          <CheckCircle2 className="w-4 h-4" />
          <span>Structure JSON copiée dans votre presse-papier !</span>
        </div>
      )}

      {importSuccess && (
        <div className="bg-emerald-600/90 text-white text-xs font-sans tracking-widest uppercase py-2 px-4 text-center flex items-center justify-center gap-2 animate-fadeIn z-10 shadow-md">
          <CheckCircle2 className="w-4 h-4" />
          <span>Configuration JSON importée et publiée sur Firebase !</span>
        </div>
      )}

      {adminMode === 'content' ? (
        <SiteContentAdminPanel
          content={siteContent}
          onChange={(updated) => {
            setSiteContent(updated);
            setContentDirty(true);
            setSaveSuccess(false);
            setSaveError(null);
          }}
        />
      ) : (
        <>
          {/* 2. ONGLETS DES SECTIONS DU MENU */}
          <div className="shrink-0 bg-[#202020] border-b border-white/5 px-4 sm:px-8 py-3 flex items-center justify-center gap-2 sm:gap-4 overflow-x-auto">
            {(['midi', 'soir', 'boissons', 'vins'] as TabKey[]).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setSaveSuccess(false);
                  }}
                  className={`px-5 sm:px-7 py-1.5 sm:py-2 rounded-full font-sans text-xs sm:text-[13px] tracking-[0.16em] uppercase font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FA6755] text-white shadow-md'
                      : 'border border-[#FA6755]/40 text-[#FA6755] hover:border-[#FA6755] hover:bg-[#FA6755]/10'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* 3. ZONE PRINCIPALE ÉDITABLE DÉROULANTE */}
          <main className="flex-1 overflow-y-auto px-4 sm:px-8 md:px-12 py-8 max-w-5xl w-full mx-auto space-y-10">
            {/* Titre et sous-titre de la section active */}
            <div className="bg-[#262626] border border-white/10 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-sans font-bold tracking-[0.16em] uppercase text-[#FA6755]">
                  EN-TÊTE DE LA SECTION ({activeTab.toUpperCase()})
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-sans tracking-wider uppercase text-white/60 mb-1">
                    Titre principal
                  </label>
                  <input
                    type="text"
                    value={currentSection.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMenu((prev) => ({
                        ...prev,
                        [activeTab]: {
                          ...prev[activeTab],
                          title: val,
                        },
                      }));
                      setMenuDirty(true);
                      setSaveSuccess(false);
                      setSaveError(null);
                    }}
                    className="w-full bg-[#1b1b1b] border border-white/10 rounded-lg px-3.5 py-2 text-white font-sans text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-sans tracking-wider uppercase text-white/60 mb-1">
                    Sous-titre / Description
                  </label>
                  <input
                    type="text"
                    value={currentSection.subtitle || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMenu((prev) => ({
                        ...prev,
                        [activeTab]: {
                          ...prev[activeTab],
                          subtitle: val,
                        },
                      }));
                      setMenuDirty(true);
                      setSaveSuccess(false);
                      setSaveError(null);
                    }}
                    className="w-full bg-[#1b1b1b] border border-white/10 rounded-lg px-3.5 py-2 text-white font-serif text-sm focus:outline-none focus:border-[#FA6755]"
                  />
                </div>
              </div>
            </div>

            {/* Liste des catégories pour la section active */}
            {currentSection.categories.map((category: MenuCategory, catIdx: number) => (
              <section
                key={category.id || catIdx}
                className="bg-[#252525] border border-white/10 rounded-2xl p-5 sm:p-7 shadow-xl space-y-6"
              >
                {/* Header de la catégorie */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={category.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setMenu((prev) => {
                          const updated = JSON.parse(JSON.stringify(prev)) as FullMenu;
                          updated[activeTab].categories[catIdx].title = val;
                          return updated;
                        });
                        setMenuDirty(true);
                        setSaveSuccess(false);
                        setSaveError(null);
                      }}
                      className="w-full max-w-lg bg-transparent text-[#FA6755] font-sans font-bold text-sm sm:text-base tracking-[0.16em] uppercase focus:outline-none focus:bg-[#1a1a1a] px-2 py-1 rounded"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddItem(catIdx)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#FA6755]/40 text-[#FA6755] hover:bg-[#FA6755] hover:text-white font-sans text-xs tracking-wider uppercase transition-colors cursor-pointer self-start sm:self-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter un plat</span>
                  </button>
                </div>

                {/* Liste des items éditables */}
                <div className="space-y-4">
                  {category.items.length === 0 ? (
                    <p className="text-center py-6 text-sm font-serif text-white/40 italic">
                      Aucun plat dans cette catégorie. Cliquez sur "+ Ajouter un plat" pour en insérer un.
                    </p>
                  ) : (
                    category.items.map((item: MenuItem, itemIdx: number) => (
                      <div
                        key={item.id || itemIdx}
                        className="group bg-[#1e1e1e] border border-white/5 hover:border-white/20 rounded-xl p-4 transition-all space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          {/* Nom du plat */}
                          <div className="flex-1">
                            <label className="block text-[10px] font-sans tracking-widest uppercase text-white/40 mb-1">
                              Nom du plat
                            </label>
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) =>
                                handleItemChange(
                                  catIdx,
                                  itemIdx,
                                  'name',
                                  e.target.value.toUpperCase()
                                )
                              }
                              className="w-full bg-[#151515] border border-white/10 rounded px-3 py-1.5 text-white font-sans font-semibold text-sm tracking-wide focus:outline-none focus:border-[#FA6755]"
                              placeholder="EX: RIGATONI ALLA CARBONARA"
                            />
                          </div>

                          {/* Prix */}
                          <div className="w-28 sm:w-32 shrink-0">
                            <label className="block text-[10px] font-sans tracking-widest uppercase text-white/40 mb-1">
                              Prix (€)
                            </label>
                            <input
                              type="text"
                              value={item.price}
                              onChange={(e) =>
                                handleItemChange(catIdx, itemIdx, 'price', e.target.value)
                              }
                              className="w-full bg-[#151515] border border-white/10 rounded px-3 py-1.5 text-white font-serif text-sm text-center focus:outline-none focus:border-[#FA6755]"
                              placeholder="18"
                            />
                          </div>

                          {/* Bouton Supprimer */}
                          <div className="pt-5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(catIdx, itemIdx)}
                              className="p-2 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
                              title="Supprimer ce plat"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Description du plat */}
                        <div>
                          <label className="block text-[10px] font-sans tracking-widest uppercase text-white/40 mb-1">
                            Description / Ingrédients
                          </label>
                          <textarea
                            rows={2}
                            value={item.description}
                            onChange={(e) =>
                              handleItemChange(catIdx, itemIdx, 'description', e.target.value)
                            }
                            className="w-full bg-[#151515] border border-white/10 rounded px-3 py-1.5 text-[#D9D9D9]/90 font-serif text-xs sm:text-sm focus:outline-none focus:border-[#FA6755] resize-y"
                            placeholder="Guanciale croustillant, pecorino romano, jaunes d'œufs bio..."
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            ))}

            {/* BARRE D'ACTION EN BAS DE PAGE */}
            <div className="pt-6 pb-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10">
              <p className="font-serif text-xs text-white/50 text-center sm:text-left">
                Pensez à cliquer sur <strong>Enregistrer</strong> pour publier vos changements sur Firebase.
              </p>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-6 py-3 rounded-lg bg-[#FA6755] hover:bg-[#e14e3b] disabled:opacity-60 text-white font-sans font-bold text-xs tracking-[0.16em] uppercase transition-colors shadow-lg cursor-pointer"
                >
                  {isSaving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-3 rounded-lg border border-white/20 text-white font-sans text-xs tracking-[0.14em] uppercase hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Fermer l'admin
                </button>
              </div>
            </div>
          </main>
        </>
      )}

      {/* MODAL DE CONFIRMATION DE RÉINITIALISATION */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-[250] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#292929] border border-white/15 rounded-2xl max-w-md w-full p-6 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-red-500/20 text-red-400 flex items-center justify-center">
              <RotateCcw className="w-6 h-6" />
            </div>
            <h3 className="font-sans font-bold text-base tracking-[0.12em] uppercase text-white">
              {adminMode === 'menu'
                ? 'Réinitialiser la carte ?'
                : 'Réinitialiser les textes, liens et horaires ?'}
            </h3>
            <p className="font-serif text-xs text-white/70 leading-relaxed">
              {adminMode === 'menu'
                ? "Toutes les modifications apportées à la carte seront réinitialisées et synchronisées sur Firebase."
                : 'Toutes les modifications apportées aux textes, redirections et horaires seront réinitialisées et synchronisées sur Firebase (sans toucher au menu).'}
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-white/20 text-white font-sans text-xs tracking-wider uppercase hover:bg-white/10 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                disabled={isSaving}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-sans font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer"
              >
                Confirmer la réinitialisation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL D'IMPORT JSON */}
      {importModalOpen && (
        <div className="fixed inset-0 z-[250] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#292929] border border-white/15 rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-sans font-bold text-base tracking-[0.12em] uppercase text-white">
                {adminMode === 'menu'
                  ? 'Importer une carte (JSON)'
                  : 'Importer textes, liens & horaires (JSON)'}
              </h3>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="p-1 text-white/60 hover:text-white cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="font-serif text-xs text-white/70 leading-relaxed">
              Collez ci-dessous un JSON exporté précédemment pour restaurer et publier immédiatement vos réglages sur Firebase.
            </p>

            <textarea
              rows={8}
              value={importJsonText}
              onChange={(e) => {
                setImportJsonText(e.target.value);
                setImportError(null);
              }}
              placeholder="{ ... }"
              className="w-full bg-[#181818] border border-white/15 rounded-lg p-3 text-white font-mono text-xs focus:outline-none focus:border-[#FA6755] resize-y"
            />

            {importError && (
              <div className="flex items-center gap-2 text-xs font-sans text-[#FA6755]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{importError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-white/20 text-white font-sans text-xs tracking-wider uppercase hover:bg-white/10 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                disabled={isSaving}
                className="px-4 py-2 rounded-lg bg-[#FA6755] hover:bg-[#e14e3b] disabled:opacity-60 text-white font-sans font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer"
              >
                Importer et publier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminView;
