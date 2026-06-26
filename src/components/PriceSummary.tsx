'use client';

import React from 'react';
import { useQuoteStore } from '../store/quoteStore';
import { ShoppingCart, Award, Truck, AlertCircle, ArrowUpRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { formatTND } from '../utils/currency';

export default function PriceSummary() {
  const router = useRouter();
  const { quantity, setQuantity, getPriceBreakdown, submitOrder } = useQuoteStore();

  const {
    baseCost,
    setupFee,
    advancedFees,
    shippingFee,
    totalPrice,
    pricePerPart,
    savings,
  } = getPriceBreakdown();

  const presets = [1, 5, 10, 50, 100];

  const handleCheckout = () => {
    submitOrder();
    router.push('/success');
  };

  return (
    <div className="w-full h-full flex flex-col bg-white dark:bg-[#12141c] border-l border-gray-200 dark:border-gray-800 p-6 overflow-y-auto justify-between">
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white pb-4 border-b border-gray-100 dark:border-gray-800">
          Résumé de la commande
        </h2>

        {/* Quantity Controller */}
        <div className="mt-6">
          <div className="flex justify-between items-center">
            <label htmlFor="quantity-slider" className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Quantité
            </label>
            <span className="text-sm font-extrabold text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1 rounded-lg font-mono">
              {quantity} {quantity === 1 ? 'pièce' : 'pièces'}
            </span>
          </div>

          <input
            id="quantity-slider"
            type="range"
            min="1"
            max="250"
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer mt-4 accent-blue-600 focus:outline-none"
          />

          {/* Quick presets */}
          <div className="grid grid-cols-5 gap-1.5 mt-3.5">
            {presets.map((val) => (
              <button
                key={val}
                onClick={() => setQuantity(val)}
                className={`py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                  quantity === val
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {val}
              </button>
            ))}
          </div>

          {/* Bulk discount badge */}
          {savings > 0 && (
            <div className="mt-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3 flex gap-2.5 text-xs text-emerald-800 dark:text-emerald-300">
              <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Remise sur quantité appliquée !</p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                  Vous avez économisé <span className="font-bold font-mono">{formatTND(savings)}</span> sur le coût de base de vos pièces.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Price Breakdown */}
        <div className="mt-8 space-y-4">
          <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Détails des coûts</h3>

          <div className="space-y-3 pt-1">
            <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
              <span>Coût de base des pièces</span>
              <span className="font-mono font-semibold tabular-nums text-gray-900 dark:text-gray-100">{formatTND(baseCost)}</span>
            </div>

            <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
              <span>Frais de configuration machine</span>
              <span className="font-mono font-semibold tabular-nums text-gray-900 dark:text-gray-100">{formatTND(setupFee)}</span>
            </div>

            {advancedFees > 0 && (
              <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                <span>Spécifications avancées</span>
                <span className="font-mono font-semibold tabular-nums text-gray-900 dark:text-gray-100">{formatTND(advancedFees)}</span>
              </div>
            )}

            <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 items-center">
              <span className="flex items-center gap-1">
                Livraison
                <Truck className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
              </span>
              <span className={`font-mono font-semibold tabular-nums ${shippingFee === 0 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-gray-900 dark:text-gray-100'}`}>
                {shippingFee === 0 ? 'GRATUITE' : formatTND(shippingFee)}
              </span>
            </div>
          </div>
        </div>

        {/* Unit price banner */}
        <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl flex items-center justify-between">
          <div className="text-xs text-gray-500 dark:text-gray-400 font-semibold">Prix par pièce :</div>
          <div className="text-lg font-extrabold text-gray-900 dark:text-white font-mono tabular-nums">
            {formatTND(pricePerPart)}
          </div>
        </div>
      </div>

      {/* Checkout */}
      <div className="mt-8 space-y-3.5">
        <div className="flex items-baseline justify-between py-3 border-t border-gray-100 dark:border-gray-800">
          <span className="text-sm font-bold text-gray-800 dark:text-gray-200">Prix Total :</span>
          <span className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono tabular-nums">
            {formatTND(totalPrice)}
          </span>
        </div>

        <button
          onClick={handleCheckout}
          className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 flex items-center justify-center gap-2 text-sm cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4" />
          Passer la commande
        </button>

        <button className="w-full py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-xl transition-colors flex items-center justify-center gap-2 text-xs">
          Demander une révision technique <ArrowUpRight className="w-3.5 h-3.5" />
        </button>

        <div className="flex gap-2 text-[10px] text-gray-400 dark:text-gray-500 mt-4 leading-normal bg-gray-50 dark:bg-gray-900 p-2.5 rounded-lg border border-gray-100 dark:border-gray-800">
          <AlertCircle className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500 shrink-0 mt-0.5" />
          <span>Les prix représentent des estimations budgétaires instantanées. Facture finale sous réserve de révision technique.</span>
        </div>
      </div>
    </div>
  );
}
