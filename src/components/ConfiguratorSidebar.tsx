'use client';

import React, { useState } from 'react';
import { useQuoteStore, ProcessType } from '../store/quoteStore';
import { formatTND } from '../utils/currency';
import {
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Info,
  Layers,
  Trash2,
} from 'lucide-react';

export default function ConfiguratorSidebar() {
  const {
    modelData,
    selectedProcess,
    selectedMaterial,
    selectedFinish,
    tolerance,
    threadTapping,
    threadedInserts,
    inspectionReport,
    setProcess,
    setMaterial,
    setFinish,
    setTolerance,
    toggleThreadTapping,
    toggleThreadedInserts,
    toggleInspectionReport,
    clearFile,
    processData,
  } = useQuoteStore();

  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [bulkEditChecked, setBulkEditChecked] = useState(false);

  const processInfo = processData[selectedProcess];

  return (
    <div className="w-full h-full flex flex-col bg-white dark:bg-[#12141c] border-r border-gray-200 dark:border-gray-800 p-6 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Configurer la pièce</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Définir les spécifications et le procédé de fabrication</p>
        </div>
        {modelData && (
          <button
            onClick={clearFile}
            className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
            title="Supprimer la pièce"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {modelData && (
        <div className="mt-4 flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={bulkEditChecked}
              onChange={(e) => setBulkEditChecked(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-gray-300 dark:border-gray-600"
            />
            <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Appliquer les configurations à toutes les pièces</span>
          </label>
          <span className="text-[10px] bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-full font-bold">
            1 pièce téléversée
          </span>
        </div>
      )}

      {/* Blender Scene Objects List */}
      {modelData?.isBlend && modelData.objectsList && (
        <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
            Objets de la scène Blender ({modelData.objectsCount})
          </span>
          <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1.5">
            {modelData.objectsList.map((obj, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs py-1.5 px-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg">
                <span className="font-mono text-gray-700 dark:text-gray-300 font-medium">{obj}</span>
                <span className="text-[9px] font-bold bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded">
                  Configuré
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DFM Feedback */}
      {modelData && modelData.flaws.length > 0 && (
        <div className="mt-4 space-y-2">
          {modelData.flaws.map((flaw) => (
            <div
              key={flaw.id}
              className={`p-3 rounded-xl border text-xs flex gap-2.5 items-start ${
                flaw.type === 'warning'
                  ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300'
                  : flaw.type === 'error'
                  ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-900 dark:text-red-300'
                  : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-300'
              }`}
            >
              {flaw.type === 'warning' || flaw.type === 'error' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500 dark:text-amber-400" />
              ) : (
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-500 dark:text-blue-400" />
              )}
              <div>
                <p className="font-bold">{flaw.message}</p>
                <p className="mt-0.5 opacity-80 leading-normal">{flaw.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Material Selection */}
      <div className="mt-6">
        <label htmlFor="material-select" className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          Matériau
        </label>
        <div className="relative mt-2">
          <select
            id="material-select"
            value={selectedMaterial}
            onChange={(e) => setMaterial(e.target.value)}
            className="w-full appearance-none bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3.5 py-3 pr-10 text-sm font-semibold text-gray-800 dark:text-gray-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          >
            {processInfo.materials.map((mat) => (
              <option key={mat.id} value={mat.id}>
                {mat.name} ({formatTND(mat.basePricePerCm3)}/cm³)
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Finish Selection */}
      <div className="mt-5">
        <label htmlFor="finish-select" className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          Finition de surface
        </label>
        <div className="relative mt-2">
          <select
            id="finish-select"
            value={selectedFinish}
            onChange={(e) => setFinish(e.target.value)}
            className="w-full appearance-none bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3.5 py-3 pr-10 text-sm font-semibold text-gray-800 dark:text-gray-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          >
            {processInfo.finishes.map((fin) => (
              <option key={fin.id} value={fin.id}>
                {fin.name} ({fin.multiplier > 1.0 ? `+${Math.round((fin.multiplier - 1) * 100)}%` : 'Prix de base'})
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Advanced Settings Accordion */}
      <div className="mt-6 border-t border-gray-100 dark:border-gray-800 pt-5">
        <button
          onClick={() => setAdvancedOpen(!advancedOpen)}
          className="w-full flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
        >
          <span>Spécifications avancées</span>
          {advancedOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {advancedOpen && (
          <div className="mt-4 space-y-4">
            {/* Tolerances Toggle */}
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-2">
                Tolérances dimensionnelles
              </label>
              <div className="grid grid-cols-2 gap-2 bg-gray-50 dark:bg-gray-900 p-1 rounded-lg border border-gray-100 dark:border-gray-800">
                <button
                  onClick={() => setTolerance('standard')}
                  className={`py-1.5 px-3 rounded-md text-xs font-bold transition-all ${
                    tolerance === 'standard'
                      ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                  }`}
                >
                  Standard (ISO 2768)
                </button>
                <button
                  onClick={() => setTolerance('tight')}
                  className={`py-1.5 px-3 rounded-md text-xs font-bold transition-all ${
                    tolerance === 'tight'
                      ? 'bg-white dark:bg-gray-800 text-blue-600 shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                  }`}
                >
                  Précision (+25%)
                </button>
              </div>
            </div>

            {/* Checkboxes / Extras */}
            <div className="space-y-3 pt-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={threadTapping}
                  onChange={toggleThreadTapping}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-gray-300 dark:border-gray-600"
                />
                <div>
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Taraudage</span>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400">Ajouter des trous filetés (+{formatTND(45)} config.)</p>
                </div>
              </label>

              {selectedProcess === '3d_printing' && (
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={threadedInserts}
                    onChange={toggleThreadedInserts}
                    className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-gray-300 dark:border-gray-600"
                  />
                  <div>
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Inserts filetés en laiton</span>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">Inserts posés à chaud (+{formatTND(7.5)} / pièce)</p>
                  </div>
                </label>
              )}

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inspectionReport}
                  onChange={toggleInspectionReport}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-gray-300 dark:border-gray-600"
                />
                <div>
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Rapport d&apos;inspection qualité</span>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400">Rapport formel d&apos;inspection dimensionnelle (+{formatTND(135)})</p>
                </div>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
