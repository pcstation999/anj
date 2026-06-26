'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useQuoteStore, Material, Finish, Order } from '@/store/quoteStore';
import { formatTND } from '@/utils/currency';
import Link from 'next/link';
import Image from 'next/image';
import ThemeToggle from '@/components/ThemeToggle';
import {
  Settings,
  Layers,
  Wrench,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  ArrowLeft,
  Briefcase,
  CheckCircle,
  ShieldCheck,
  LogOut,
  AlertTriangle,
  Lock,
  ShoppingBag,
  Eye,
  X,
  KeyRound,
  PackageCheck,
  Clock3,
  Truck,
  FileBox,
  Download,
  FileCode2,
  AlertCircle,
} from 'lucide-react';
import {
  attemptLogin,
  validateSession,
  destroySession,
  isLockedOut,
  lockoutSecondsRemaining,
  isSetupRequired,
  setupAdminPassword,
} from '@/utils/auth';

type TabType = 'orders' | 'general' | 'materials' | 'finishes';

// ─── Order Status Badge ────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: Order['status'] }) {
  const styles = {
    pending: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
    processing: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    completed: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
  };
  const labels = { pending: 'En attente', processing: 'En cours', completed: 'Terminée' };
  const Icons = { pending: Clock3, processing: Truck, completed: PackageCheck };
  const Icon = Icons[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${styles[status]}`}>
      <Icon className="w-3 h-3" />
      {labels[status]}
    </span>
  );
}

// ─── Order Detail Modal ────────────────────────────────────────────────────────
function OrderModal({ order, onClose, onUpdateStatus }: {
  order: Order;
  onClose: () => void;
  onUpdateStatus: (id: string, status: Order['status']) => void;
}) {
  const handleDownload = () => {
    if (!order.fileDataUrl || !order.fileName) return;
    const a = document.createElement('a');
    a.href = order.fileDataUrl;
    a.download = order.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white dark:bg-[#12141c] rounded-3xl border border-gray-200 dark:border-gray-800 shadow-2xl p-8 z-10 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-lg font-black text-gray-900 dark:text-white">Détail Commande</h3>
            <p className="text-xs font-mono text-blue-600 mt-0.5">{order.id}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* File Download Section */}
        <div className={`mb-5 p-4 rounded-2xl border flex items-center gap-4 ${
          order.fileDataUrl
            ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/40'
            : 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800'
        }`}>
          <div className={`p-3 rounded-xl ${
            order.fileDataUrl
              ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
              : 'bg-gray-200 dark:bg-gray-800 text-gray-400'
          }`}>
            <FileCode2 className="w-6 h-6" />
          </div>
          <div className="flex-grow min-w-0">
            <p className="text-xs font-black text-gray-800 dark:text-gray-200 truncate">
              {order.fileName ?? 'Fichier inconnu'}
            </p>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
              {order.fileSize ?? 'Taille inconnue'}
            </p>
          </div>
          {order.fileDataUrl ? (
            <button
              onClick={handleDownload}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md shadow-blue-500/20"
            >
              <Download className="w-3.5 h-3.5" />
              Télécharger
            </button>
          ) : (
            <div className="flex-shrink-0 flex items-center gap-1.5 text-[10px] text-gray-400 dark:text-gray-500 font-semibold">
              <AlertCircle className="w-3.5 h-3.5" />
              Indisponible
            </div>
          )}
        </div>

        <div className="space-y-3 text-xs">
          {[
            { label: 'Fichier', value: order.fileName ?? '—' },
            { label: 'Taille', value: order.fileSize ?? '—' },
            { label: 'Date', value: new Date(order.date).toLocaleString('fr-FR') },
            { label: 'Procédé', value: order.process },
            { label: 'Matériau', value: order.material },
            { label: 'Finition', value: order.finish },
            { label: 'Quantité', value: `${order.quantity} pièce${order.quantity > 1 ? 's' : ''}` },
            { label: 'Prix Total', value: formatTND(order.totalPrice) },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between py-2.5 border-b border-gray-100 dark:border-gray-800">
              <span className="font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100 font-mono">{value}</span>
            </div>
          ))}
          <div className="flex justify-between py-2.5">
            <span className="font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Statut</span>
            <StatusBadge status={order.status} />
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">Changer le statut :</p>
          <div className="flex gap-2 flex-wrap">
            {(['pending', 'processing', 'completed'] as Order['status'][]).map((s) => (
              <button
                key={s}
                onClick={() => { onUpdateStatus(order.id, s); onClose(); }}
                disabled={order.status === s}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  s === 'pending' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 hover:bg-amber-200'
                  : s === 'processing' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 hover:bg-blue-200'
                  : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-200'
                }`}
              >
                {s === 'pending' ? 'En attente' : s === 'processing' ? 'En cours' : 'Terminée'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function AdminPanel() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('orders');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const {
    processData,
    threadTappingFee,
    threadedInsertsFee,
    inspectionReportFee,
    freeShippingThreshold,
    shippingFeeAmount,
    orders,
    updateSetupFee,
    updateMaterials,
    updateFinishes,
    updateFees,
    resetToDefault,
    updateOrderStatus,
  } = useQuoteStore();

  // ── Auth state ──
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  // Login form
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lockoutCountdown, setLockoutCountdown] = useState(0);
  // Setup form
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');
  const [setupError, setSetupError] = useState<string | null>(null);
  const [setupLoading, setSetupLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
    validateSession().then((valid) => {
      if (valid) {
        setIsAuthenticated(true);
      } else {
        setNeedsSetup(isSetupRequired());
      }
    });
  }, []);

  useEffect(() => {
    if (lockoutCountdown <= 0) return;
    const timer = setTimeout(() => setLockoutCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(timer);
  }, [lockoutCountdown]);

  const triggerToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // ── First-time setup handler ──
  const handleSetup = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setSetupError(null);
    if (setupPassword.length < 8) {
      setSetupError('Le mot de passe doit comporter au moins 8 caractères.');
      return;
    }
    if (setupPassword !== setupConfirm) {
      setSetupError('Les mots de passe ne correspondent pas.');
      return;
    }
    setSetupLoading(true);
    try {
      await setupAdminPassword(setupPassword);
      setNeedsSetup(false);
      triggerToast('Mot de passe administrateur défini avec succès !');
    } finally {
      setSetupLoading(false);
    }
  }, [setupPassword, setupConfirm]);

  // ── Login handler ──
  const handleLogin = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || lockoutCountdown > 0) return;
    setIsSubmitting(true);
    setAuthError(null);
    try {
      const result = await attemptLogin(password);
      if (result.success) {
        setIsAuthenticated(true);
        setPassword('');
      } else {
        setAuthError(result.errorMessage);
        if (result.lockedOut) setLockoutCountdown(lockoutSecondsRemaining());
        setPassword('');
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [password, isSubmitting, lockoutCountdown]);

  const handleLogout = () => {
    destroySession();
    setIsAuthenticated(false);
    setNeedsSetup(isSetupRequired());
  };

  // ── Order status update ──
  const handleUpdateOrderStatus = (id: string, status: Order['status']) => {
    updateOrderStatus(id, status);
    triggerToast('Statut de la commande mis à jour !');
  };

  // ── Loading screen ──
  if (!mounted) {
    return (
      <div className="w-full min-h-screen bg-[#0f1115] flex items-center justify-center">
        <p className="text-sm font-semibold text-gray-500 animate-pulse">Chargement...</p>
      </div>
    );
  }

  // ─── First-time Setup Screen ───────────────────────────────────────────────
  if (!isAuthenticated && needsSetup) {
    return (
      <div className="w-full min-h-screen bg-[#0f1115] flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

        {successMsg && (
          <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white text-xs font-bold px-4 py-3.5 rounded-xl shadow-lg flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            {successMsg}
          </div>
        )}

        <div className="w-full max-w-md bg-gray-900/60 backdrop-blur-xl border border-gray-800 p-8 rounded-3xl shadow-2xl z-10 flex flex-col items-center">
          <div className="bg-purple-600/20 p-4 rounded-2xl text-purple-400 border border-purple-500/20 mb-6">
            <KeyRound className="w-10 h-10" />
          </div>

          <h2 className="text-2xl font-black text-white text-center tracking-tight">
            Configuration Initiale
          </h2>
          <p className="text-xs text-gray-400 text-center mt-2 leading-relaxed max-w-xs">
            Bienvenue ! C&apos;est votre première connexion. Définissez un mot de passe sécurisé pour protéger ce panneau d&apos;administration.
          </p>

          <form onSubmit={handleSetup} className="w-full mt-8 space-y-4" noValidate>
            <div>
              <label htmlFor="setup-password" className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                Nouveau Mot de Passe (min. 8 caractères)
              </label>
              <input
                id="setup-password"
                type="password"
                placeholder="Choisir un mot de passe fort..."
                value={setupPassword}
                onChange={(e) => { setSetupPassword(e.target.value); setSetupError(null); }}
                maxLength={128}
                autoComplete="new-password"
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3.5 text-sm font-semibold text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                required
              />
            </div>

            <div>
              <label htmlFor="setup-confirm" className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                Confirmer le Mot de Passe
              </label>
              <input
                id="setup-confirm"
                type="password"
                placeholder="Répéter le mot de passe..."
                value={setupConfirm}
                onChange={(e) => { setSetupConfirm(e.target.value); setSetupError(null); }}
                maxLength={128}
                autoComplete="new-password"
                className={`w-full bg-gray-950 border rounded-xl px-4 py-3.5 text-sm font-semibold text-white focus:outline-none transition-all ${
                  setupError ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-gray-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500'
                }`}
                required
              />
              {setupError && (
                <p role="alert" className="text-[11px] font-bold text-red-400 mt-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                  {setupError}
                </p>
              )}
            </div>

            {/* Password strength indicator */}
            <div className="flex gap-1 mt-1">
              {[1, 2, 3, 4].map((level) => {
                const strength = Math.min(4, Math.floor(setupPassword.length / 3));
                const colors = ['bg-red-500', 'bg-amber-500', 'bg-yellow-400', 'bg-emerald-500'];
                return (
                  <div
                    key={level}
                    className={`h-1 flex-1 rounded-full transition-all ${level <= strength ? colors[strength - 1] : 'bg-gray-700'}`}
                  />
                );
              })}
            </div>

            <button
              type="submit"
              disabled={setupLoading}
              className="w-full py-4 bg-purple-600 hover:bg-purple-500 disabled:bg-purple-900 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs transition-all shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2 cursor-pointer mt-4"
            >
              {setupLoading ? 'Enregistrement...' : 'Définir le Mot de Passe & Continuer →'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ─── Login Screen ────────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    const locked = lockoutCountdown > 0 || isLockedOut();
    return (
      <div className="w-full min-h-screen bg-[#0f1115] flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="w-full max-w-md bg-gray-900/60 backdrop-blur-xl border border-gray-800 p-8 rounded-3xl shadow-2xl z-10 flex flex-col items-center">
          <div className="bg-blue-600/20 p-4 rounded-2xl text-blue-500 border border-blue-500/20 mb-6">
            <ShieldCheck className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-black text-white text-center tracking-tight">Accès Sécurisé</h2>
          <p className="text-xs text-gray-400 text-center mt-2 leading-relaxed max-w-xs">
            Veuillez saisir le mot de passe administrateur pour modifier les tarifs et filaments.
          </p>

          <form onSubmit={handleLogin} className="w-full mt-8 space-y-4" noValidate>
            <div>
              <label htmlFor="admin-password" className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                Mot de Passe Administrateur
              </label>
              <input
                id="admin-password"
                type="password"
                placeholder="Saisir le mot de passe..."
                value={password}
                onChange={(e) => { setPassword(e.target.value); setAuthError(null); }}
                disabled={locked || isSubmitting}
                maxLength={128}
                autoComplete="current-password"
                className={`w-full bg-gray-950 border rounded-xl px-4 py-3.5 text-sm font-semibold text-white focus:outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  authError ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-gray-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                }`}
                required
              />
              {authError && (
                <p role="alert" className="text-[11px] font-bold text-red-400 mt-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                  {authError}
                </p>
              )}
              {locked && lockoutCountdown > 0 && (
                <p className="text-[11px] font-bold text-amber-400 mt-2 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 flex-shrink-0" />
                  Accès bloqué — déblocage dans {lockoutCountdown}s
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={locked || isSubmitting}
              className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-900 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer mt-6"
            >
              {isSubmitting ? 'Vérification...' : 'Déverrouiller'}
            </button>
            <Link
              href="/quote"
              className="w-full py-3.5 bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer text-center"
            >
              Retour au Devis
            </Link>
          </form>
        </div>
      </div>
    );
  }

  // ─── Authenticated Admin Panel ────────────────────────────────────────────────
  const printConfig = processData['3d_printing'];

  const handleSaveGeneral = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const parsePositiveFloat = (key: string, fallback: number): number => {
      const raw = parseFloat(formData.get(key) as string);
      return isFinite(raw) && raw >= 0 ? raw : fallback;
    };
    updateSetupFee(parsePositiveFloat('setupFee', printConfig.setupFee));
    updateFees({
      threadTappingFee: parsePositiveFloat('threadTappingFee', threadTappingFee),
      threadedInsertsFee: parsePositiveFloat('threadedInsertsFee', threadedInsertsFee),
      inspectionReportFee: parsePositiveFloat('inspectionReportFee', inspectionReportFee),
      freeShippingThreshold: parsePositiveFloat('freeShippingThreshold', freeShippingThreshold),
      shippingFeeAmount: parsePositiveFloat('shippingFeeAmount', shippingFeeAmount),
    });
    triggerToast('Paramètres généraux sauvegardés avec succès !');
  };

  const handleAddMaterial = () => {
    const newMat: Material = { id: `material_${Date.now()}`, name: 'Nouveau Matériau', basePricePerCm3: 0.5 };
    updateMaterials([...printConfig.materials, newMat]);
    triggerToast('Nouveau matériau ajouté');
  };
  const handleEditMaterial = (id: string, field: keyof Material, value: string | number) => {
    updateMaterials(printConfig.materials.map((m) => m.id === id ? { ...m, [field]: value } : m));
  };
  const handleDeleteMaterial = (id: string) => {
    if (printConfig.materials.length <= 1) { alert('Vous devez conserver au moins un matériau.'); return; }
    updateMaterials(printConfig.materials.filter((m) => m.id !== id));
    triggerToast('Matériau supprimé !');
  };

  const handleAddFinish = () => {
    const newFinish: Finish = { id: `finish_${Date.now()}`, name: 'Nouvelle Finition', multiplier: 1.2 };
    updateFinishes([...printConfig.finishes, newFinish]);
    triggerToast('Nouvelle finition ajoutée');
  };
  const handleEditFinish = (id: string, field: keyof Finish, value: string | number) => {
    updateFinishes(printConfig.finishes.map((f) => f.id === id ? { ...f, [field]: value } : f));
  };
  const handleDeleteFinish = (id: string) => {
    if (printConfig.finishes.length <= 1) { alert('Vous devez conserver au moins une finition.'); return; }
    updateFinishes(printConfig.finishes.filter((f) => f.id !== id));
    triggerToast('Finition supprimée !');
  };

  const handleResetDefaults = () => {
    if (confirm('Voulez-vous vraiment réinitialiser tous les tarifs aux valeurs par défaut ?')) {
      resetToDefault();
      triggerToast('Tous les tarifs ont été réinitialisés.');
    }
  };

  const inputCls = 'w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3.5 py-3 text-sm font-semibold text-gray-800 dark:text-gray-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500';
  const inlineCellInputCls = 'bg-transparent border-b border-transparent hover:border-gray-200 dark:hover:border-gray-600 focus:border-blue-500 py-0.5 font-bold text-gray-800 dark:text-gray-100 focus:outline-none';

  const tabs = [
    { id: 'orders', label: 'Commandes Clients', icon: <ShoppingBag className="w-4 h-4" />, badge: (orders || []).filter(o => o.status === 'pending').length },
    { id: 'general', label: 'Configuration Générale', icon: <Settings className="w-4 h-4" /> },
    { id: 'materials', label: 'Filaments & Matériaux', icon: <Layers className="w-4 h-4" /> },
    { id: 'finishes', label: 'Finitions de Surface', icon: <Wrench className="w-4 h-4" /> },
  ];

  return (
    <div className="w-full min-h-screen bg-[#F4F6F8] dark:bg-[#0d0e12] text-gray-900 dark:text-gray-100 font-sans flex flex-col justify-between transition-colors duration-200">
      {/* Toast */}
      {successMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white text-xs font-bold px-4 py-3.5 rounded-xl shadow-lg flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4" />
          {successMsg}
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <OrderModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdateStatus={handleUpdateOrderStatus}
        />
      )}

      {/* Header */}
      <header className="w-full bg-white dark:bg-[#12141c] border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between shrink-0 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/quote" className="flex items-center gap-2 text-gray-400 dark:text-gray-500 hover:text-blue-600 transition-colors mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="relative w-12 h-12">
            <Image src="/logo_transparent.png" alt="Anj Logo" fill className="object-contain drop-shadow-sm" priority />
          </div>
          <div>
            <h1 className="text-lg font-black text-gray-900 dark:text-white tracking-tight">
              Anj<span className="text-blue-600">Console</span>
            </h1>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">
              Panel d&apos;Administration
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleResetDefaults}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Réinitialiser les tarifs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </button>
          <Link href="/quote" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-blue-500/10">
            Retour Éditeur
          </Link>
          <ThemeToggle />
          <button
            onClick={handleLogout}
            className="p-2.5 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 rounded-xl transition-colors cursor-pointer"
            title="Se déconnecter"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-grow w-full max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-[25%] shrink-0 flex flex-col gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`p-3.5 rounded-xl border font-bold text-xs text-left flex items-center gap-3 transition-all ${
                activeTab === tab.id
                  ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 ring-1 ring-blue-600'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
              }`}
            >
              {tab.icon}
              <span className="flex-grow">{tab.label}</span>
              {'badge' in tab && (tab.badge as number) > 0 && (
                <span className="ml-auto bg-amber-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}

          <div className="mt-8 p-4 bg-blue-50/60 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-2xl">
            <h4 className="text-xs font-black text-blue-900 dark:text-blue-300 uppercase tracking-wider">
              Aide à l&apos;édition
            </h4>
            <p className="text-[11px] text-blue-700 dark:text-blue-400 mt-2 leading-relaxed">
              Toutes les modifications sont appliquées instantanément aux calculs de devis. Les valeurs sont persistées localement dans votre navigateur.
            </p>
          </div>
        </aside>

        {/* Content */}
        <section className="flex-grow bg-white dark:bg-[#12141c] border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm p-8 overflow-hidden">

          {/* TAB: Orders */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {/* Stats */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Commandes Clients</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Gérez et suivez toutes les commandes reçues</p>
                </div>
                <div className="flex gap-3">
                  {([
                    { label: 'En attente', count: (orders || []).filter(o => o.status === 'pending').length, color: 'text-amber-500' },
                    { label: 'En cours', count: (orders || []).filter(o => o.status === 'processing').length, color: 'text-blue-500' },
                    { label: 'Terminées', count: (orders || []).filter(o => o.status === 'completed').length, color: 'text-emerald-500' },
                  ]).map(({ label, count, color }) => (
                    <div key={label} className="text-center bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl px-4 py-2">
                      <p className={`text-xl font-black ${color}`}>{count}</p>
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">{label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Orders table */}
              {(!orders || orders.length === 0) ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-3xl mb-6 border border-gray-100 dark:border-gray-800">
                    <FileBox className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto" />
                  </div>
                  <h4 className="text-base font-bold text-gray-500 dark:text-gray-400">Aucune commande reçue</h4>
                  <p className="text-xs text-gray-400 mt-2 max-w-xs leading-relaxed">
                    Les commandes passeront par le configurateur de devis et apparaîtront ici automatiquement.
                  </p>
                  <Link href="/quote" className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-all">
                    Voir le Configurateur →
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto pt-4 border-t border-gray-100 dark:border-gray-800">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-400 uppercase font-black tracking-wider">
                        <th className="py-3 px-2">Réf.</th>
                        <th className="py-3 px-2">Date</th>
                        <th className="py-3 px-2">Fichier</th>
                        <th className="py-3 px-2">Qté</th>
                        <th className="py-3 px-2">Total</th>
                        <th className="py-3 px-2">Statut</th>
                        <th className="py-3 px-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...(orders || [])].reverse().map((order) => (
                        <tr key={order.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                          <td className="py-3.5 px-2 font-mono text-blue-600 dark:text-blue-400 font-black">
                            {order.id}
                          </td>
                          <td className="py-3.5 px-2 text-gray-500 dark:text-gray-400">
                            {new Date(order.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>
                          <td className="py-3.5 px-2 max-w-[150px] truncate font-semibold text-gray-700 dark:text-gray-300">
                            {order.fileName ?? '—'}
                          </td>
                          <td className="py-3.5 px-2 font-mono font-bold text-gray-900 dark:text-gray-100">
                            {order.quantity}×
                          </td>
                          <td className="py-3.5 px-2 font-mono font-black text-gray-900 dark:text-white">
                            {formatTND(order.totalPrice)}
                          </td>
                          <td className="py-3.5 px-2">
                            <StatusBadge status={order.status} />
                          </td>
                          <td className="py-3.5 px-2 text-right">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all cursor-pointer"
                              title="Voir détails"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB: General Settings */}
          {activeTab === 'general' && (
            <form onSubmit={handleSaveGeneral} className="space-y-6">
              <div>
                <h3 className="text-lg font-black text-gray-900 dark:text-white">Configuration Générale</h3>
                <p className="text-xs text-gray-400 mt-0.5">Ajustez les frais de base et règles de livraison</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100 dark:border-gray-800">
                {[
                  { name: 'setupFee', label: 'Frais de Configuration Machine (TND)', defaultValue: printConfig.setupFee },
                  { name: 'freeShippingThreshold', label: 'Seuil de Livraison Gratuite (TND)', defaultValue: freeShippingThreshold },
                  { name: 'shippingFeeAmount', label: 'Frais de Livraison Standard (TND)', defaultValue: shippingFeeAmount },
                  { name: 'threadTappingFee', label: 'Coût Service Taraudage (TND)', defaultValue: threadTappingFee },
                  { name: 'threadedInsertsFee', label: 'Coût par Insert Fileté posé (TND)', defaultValue: threadedInsertsFee },
                  { name: 'inspectionReportFee', label: "Coût Rapport d'Inspection Qualité (TND)", defaultValue: inspectionReportFee },
                ].map(({ name, label, defaultValue }) => (
                  <div key={name}>
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block mb-2">{label}</label>
                    <input type="number" step="0.001" min="0" name={name} defaultValue={defaultValue} className={inputCls} required />
                  </div>
                ))}
              </div>
              <div className="pt-6 border-t border-gray-100 dark:border-gray-800 flex justify-end">
                <button type="submit" className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-blue-500/10 cursor-pointer">
                  <Save className="w-3.5 h-3.5" />
                  Sauvegarder les Paramètres
                </button>
              </div>
            </form>
          )}

          {/* TAB: Materials */}
          {activeTab === 'materials' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Filaments & Matériaux</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Gérez le coût par cm³ des matières consommables</p>
                </div>
                <button onClick={handleAddMaterial} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center gap-1 transition-all cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Ajouter
                </button>
              </div>
              <div className="overflow-x-auto pt-4 border-t border-gray-100 dark:border-gray-800">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-400 uppercase font-black tracking-wider">
                      <th className="py-3 px-2">Identifiant</th>
                      <th className="py-3 px-2">Nom du Filament</th>
                      <th className="py-3 px-2">Prix de base (TND / cm³)</th>
                      <th className="py-3 px-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printConfig.materials.map((mat) => (
                      <tr key={mat.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50/50 dark:hover:bg-gray-800/50">
                        <td className="py-3.5 px-2 font-mono text-gray-400 font-semibold">{mat.id}</td>
                        <td className="py-3.5 px-2">
                          <input type="text" value={mat.name} onChange={(e) => handleEditMaterial(mat.id, 'name', e.target.value)} className={`${inlineCellInputCls} w-full max-w-[240px]`} />
                        </td>
                        <td className="py-3.5 px-2">
                          <input type="number" step="0.001" min="0" value={mat.basePricePerCm3} onChange={(e) => handleEditMaterial(mat.id, 'basePricePerCm3', parseFloat(e.target.value) || 0)} className={`${inlineCellInputCls} font-mono w-24`} />
                        </td>
                        <td className="py-3.5 px-2 text-right">
                          <button onClick={() => handleDeleteMaterial(mat.id)} className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-all cursor-pointer" title="Supprimer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: Finishes */}
          {activeTab === 'finishes' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Finition de Surface</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Configurez les coefficients multiplicateurs de traitement</p>
                </div>
                <button onClick={handleAddFinish} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center gap-1 transition-all cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Ajouter
                </button>
              </div>
              <div className="overflow-x-auto pt-4 border-t border-gray-100 dark:border-gray-800">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-400 uppercase font-black tracking-wider">
                      <th className="py-3 px-2">Identifiant</th>
                      <th className="py-3 px-2">Type de Traitement</th>
                      <th className="py-3 px-2">Coeff. Multiplicateur</th>
                      <th className="py-3 px-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printConfig.finishes.map((fin) => (
                      <tr key={fin.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50/50 dark:hover:bg-gray-800/50">
                        <td className="py-3.5 px-2 font-mono text-gray-400 font-semibold">{fin.id}</td>
                        <td className="py-3.5 px-2">
                          <input type="text" value={fin.name} onChange={(e) => handleEditFinish(fin.id, 'name', e.target.value)} className={`${inlineCellInputCls} w-full max-w-[240px]`} />
                        </td>
                        <td className="py-3.5 px-2">
                          <input type="number" step="0.01" min="0.1" value={fin.multiplier} onChange={(e) => handleEditFinish(fin.id, 'multiplier', parseFloat(e.target.value) || 1.0)} className={`${inlineCellInputCls} font-mono w-24`} />
                        </td>
                        <td className="py-3.5 px-2 text-right">
                          <button onClick={() => handleDeleteFinish(fin.id)} className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-all cursor-pointer" title="Supprimer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-[#12141c] border-t border-gray-200 dark:border-gray-800 py-6 px-6 text-center text-xs text-gray-400 shrink-0">
        © 2026 AnjQuote Ecosystem. Console de Gestion des Tarifs Sécurisée.
      </footer>
    </div>
  );
}
