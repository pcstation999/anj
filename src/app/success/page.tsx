'use client';

import React from 'react';
import Link from 'next/link';
import { useQuoteStore } from '@/store/quoteStore';
import { formatTND } from '@/utils/currency';
import { CheckCircle2, ArrowLeft, ClipboardList, Briefcase, FileCode2 } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import Image from 'next/image';

export default function SuccessPage() {
  const {
    modelData,
    selectedProcess,
    selectedMaterial,
    selectedFinish,
    quantity,
    getPriceBreakdown,
    processData,
  } = useQuoteStore();

  const { totalPrice, baseCost, setupFee, advancedFees, shippingFee } = getPriceBreakdown();

  const processName = processData[selectedProcess]?.name || 'Custom Process';
  const processInfo = processData[selectedProcess];
  const materialName = processInfo?.materials.find((m) => m.id === selectedMaterial)?.name || selectedMaterial;
  const finishName = processInfo?.finishes.find((f) => f.id === selectedFinish)?.name || selectedFinish;

  return (
    <div className="w-full min-h-screen bg-[#F8F9FA] dark:bg-[#0d0e12] text-gray-900 dark:text-gray-100 font-sans flex flex-col justify-between transition-colors duration-200">
      {/* Header */}
      <header className="w-full bg-white dark:bg-[#12141c] border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12">
            <Image src="/logo_transparent.png" alt="Anj Logo" fill className="object-contain drop-shadow-sm" priority />
          </div>
          <span className="text-lg font-black text-gray-900 dark:text-white">
            Anj<span className="text-blue-600">Quote</span>
          </span>
        </div>
        <ThemeToggle />
      </header>

      {/* Main content area */}
      <main className="flex-grow w-full max-w-2xl mx-auto px-6 py-16 flex flex-col items-center">
        <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-full text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 mb-6">
          <CheckCircle2 className="w-14 h-14" />
        </div>

        <h2 className="text-3xl font-black text-gray-900 dark:text-white text-center tracking-tight">
          Commande passée avec succès !
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-3 max-w-md">
          Merci pour votre commande. Nos ingénieurs examinent votre modèle CAO pour vérifier sa faisabilité technique avant de lancer la configuration de la production.
        </p>

        {/* Order Receipt Details Card */}
        <div className="w-full bg-white dark:bg-[#12141c] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 mt-10 shadow-sm">
          <div className="flex items-center gap-2 pb-4 border-b border-gray-100 dark:border-gray-800 mb-4">
            <ClipboardList className="w-5 h-5 text-blue-600" />
            <h3 className="font-extrabold text-sm text-gray-800 dark:text-gray-200">Détails de fabrication</h3>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="flex justify-between border-b border-gray-50 dark:border-gray-800 pb-2.5">
              <span className="text-gray-400 font-semibold">Fichier CAO :</span>
              <span className="font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5 font-mono">
                <FileCode2 className="w-3.5 h-3.5 text-blue-500" />
                {modelData ? modelData.name : 'Sample_CAD_Part.step'}
              </span>
            </div>

            {modelData && (
              <div className="flex justify-between border-b border-gray-50 dark:border-gray-800 pb-2.5">
                <span className="text-gray-400 font-semibold">Dimensions :</span>
                <span className="font-bold text-gray-800 dark:text-gray-200 font-mono">
                  {modelData.dimensions.x} × {modelData.dimensions.y} × {modelData.dimensions.z} mm (Vol: {modelData.volume} cm³)
                </span>
              </div>
            )}

            <div className="flex justify-between border-b border-gray-50 dark:border-gray-800 pb-2.5">
              <span className="text-gray-400 font-semibold">Procédé sélectionné :</span>
              <span className="font-bold text-gray-800 dark:text-gray-200">{processName}</span>
            </div>

            <div className="flex justify-between border-b border-gray-50 dark:border-gray-800 pb-2.5">
              <span className="text-gray-400 font-semibold">Matériau :</span>
              <span className="font-bold text-gray-800 dark:text-gray-200">{materialName}</span>
            </div>

            <div className="flex justify-between border-b border-gray-50 dark:border-gray-800 pb-2.5">
              <span className="text-gray-400 font-semibold">Finition de surface :</span>
              <span className="font-bold text-gray-800 dark:text-gray-200">{finishName}</span>
            </div>

            <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <span className="text-gray-400 font-semibold">Quantité commandée :</span>
              <span className="font-bold text-blue-600 font-mono text-sm bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded">
                {quantity} {quantity === 1 ? 'pièce' : 'pièces'}
              </span>
            </div>

            <div className="space-y-2 pt-2 bg-gray-50 dark:bg-gray-900 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="flex justify-between text-gray-500 dark:text-gray-400">
                <span>Sous-total pièces :</span>
                <span className="font-bold font-mono">{formatTND(baseCost)}</span>
              </div>
              <div className="flex justify-between text-gray-500 dark:text-gray-400">
                <span>Configuration machine :</span>
                <span className="font-bold font-mono">{formatTND(setupFee)}</span>
              </div>
              {advancedFees > 0 && (
                <div className="flex justify-between text-gray-500 dark:text-gray-400">
                  <span>Spécifications avancées :</span>
                  <span className="font-bold font-mono">{formatTND(advancedFees)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-500 dark:text-gray-400">
                <span>Livraison :</span>
                <span className="font-bold font-mono text-emerald-600 dark:text-emerald-400">
                  {shippingFee === 0 ? 'GRATUITE' : formatTND(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-gray-800 dark:text-white pt-2 border-t border-gray-200 dark:border-gray-700 font-extrabold text-sm">
                <span>Total général payé :</span>
                <span className="font-mono text-blue-600 dark:text-blue-400">{formatTND(totalPrice)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full justify-center">
          <Link
            href="/quote"
            className="px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20 text-xs text-center flex items-center justify-center gap-1.5"
          >
            Commander une autre pièce
          </Link>
          <Link
            href="/"
            className="px-6 py-3.5 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-bold rounded-xl transition-colors text-xs text-center flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Retourner à l&apos;accueil
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-[#12141c] border-t border-gray-100 dark:border-gray-800 py-6 px-6 text-center text-xs text-gray-400">
        © 2026 AnjQuote. Tous droits réservés. Facture de commande envoyée par e-mail.
      </footer>
    </div>
  );
}
