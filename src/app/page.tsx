'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Printer,
  ArrowRight,
  UploadCloud,
  ShieldCheck,
  Clock,
  BadgePercent,
  Briefcase,
} from 'lucide-react';

import ThemeToggle from '@/components/ThemeToggle';

export default function LandingPage() {
  return (
    <div className="w-full min-h-screen bg-[#F8F9FA] dark:bg-[#0d0e12] text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
      {/* Premium Header */}
      <header className="w-full bg-white dark:bg-[#12141c] border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12">
            <Image src="/logo_transparent.png" alt="Anj Logo" fill className="object-contain drop-shadow-sm" priority />
          </div>
          <div>
            <h1 className="text-lg font-black text-gray-900 dark:text-white tracking-tight">
              Anj<span className="text-blue-600">Quote</span>
            </h1>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 font-semibold uppercase tracking-widest">
              Écosystème de fabrication numérique
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Link
            href="/quote"
            className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-all shadow-md shadow-blue-500/10"
          >
            Obtenir un devis instantané
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-24 px-6 max-w-7xl mx-auto flex flex-col items-center text-center overflow-hidden">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-60 -z-10" />

        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 text-xs font-bold px-3 py-1.5 rounded-full mb-6 flex items-center gap-2">
          <BadgePercent className="w-4 h-4" /> Moteur de devis instantané B2B de nouvelle génération
        </div>

        <h2 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tight leading-[1.1] max-w-3xl">
          Fabrication à la <span className="text-blue-600">demande</span> en quelques secondes
        </h2>
        <p className="text-base md:text-lg text-gray-500 dark:text-gray-400 mt-6 max-w-2xl leading-relaxed">
          Téléversez vos fichiers CAO 3D, configurez les paramètres du procédé et obtenez un prix
          instantané. Du prototype à la production en petite série.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md">
          <Link
            href="/quote"
            className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-xl shadow-blue-500/20 hover:shadow-blue-500/30 transition-all flex items-center justify-center gap-2"
          >
            Accéder au configurateur de devis <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            onClick={() => {
              const el = document.getElementById('capabilities');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-8 py-4 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
          >
            Explorer nos capacités
          </button>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 w-full">
          {[
            {
              icon: <Clock className="w-6 h-6 text-blue-600" />,
              title: 'Retour DFM instantané',
              description:
                "Notre moteur analyse les paramètres géométriques STL pour vous alerter immédiatement des parois minces et des contraintes de fabrication.",
            },
            {
              icon: <ShieldCheck className="w-6 h-6 text-blue-600" />,
              title: 'Qualité industrielle garantie',
              description:
                "Rapports d'inspection dimensionnelle rigoureux, outillage à haute tolérance et matériaux premium standard sur toutes les séries.",
            },
            {
              icon: <UploadCloud className="w-6 h-6 text-blue-600" />,
              title: 'Analyse mathématique réelle STL',
              description:
                "Téléversez de réels fichiers STL pour calculer le volume physique et les dimensions de la boîte englobante directement dans le navigateur.",
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="p-6 bg-white dark:bg-[#12141c] border border-gray-200/80 dark:border-gray-800 rounded-2xl text-left shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl w-fit mb-4">
                {item.icon}
              </div>
              <h4 className="font-bold text-gray-900 dark:text-white text-base">{item.title}</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Capabilities Section */}
      <section
        id="capabilities"
        className="py-24 bg-white dark:bg-[#12141c] border-t border-gray-200 dark:border-gray-800 px-6"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h3 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              Capacités de fabrication
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 leading-relaxed">
              Nous proposons des procédés de qualité industrielle adaptés aux exigences de votre
              projet.
            </p>
          </div>

          <div className="max-w-md mx-auto">
            <div className="p-8 border border-gray-200 dark:border-gray-700 rounded-2xl flex flex-col justify-between hover:border-blue-500 bg-white dark:bg-[#0d0e12] transition-colors shadow-sm">
              <div>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-blue-600 w-fit mb-6">
                  <Printer className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                  Impression 3D (Additive)
                </h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 leading-relaxed">
                  Idéal pour le prototypage complexe, les structures internes creuses et les profils
                  organiques. Matériaux supportés : PLA, ABS, Nylon (PA12) et résines rigides.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-400">Délai : à partir de 2 jours</span>
                <Link
                  href="/quote"
                  className="text-blue-600 hover:text-blue-500 font-bold text-sm flex items-center gap-1"
                >
                  Configurer <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-950 dark:bg-[#080910] text-gray-400 py-12 px-6 border-t border-gray-900">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Briefcase className="w-4 h-4" />
            </div>
            <span className="text-white font-bold">AnjQuote Solutions Inc.</span>
          </div>
          <p className="text-xs">© 2026 AnjQuote. Tous droits réservés. Précision garantie.</p>
        </div>
      </footer>
    </div>
  );
}
