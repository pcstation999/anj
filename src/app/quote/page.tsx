'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useQuoteStore } from '@/store/quoteStore';
import ConfiguratorSidebar from '@/components/ConfiguratorSidebar';
import PriceSummary from '@/components/PriceSummary';
import UploadDropzone from '@/components/UploadDropzone';
import { FileCode2, ArrowLeft, Settings } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import ThemeToggle from '@/components/ThemeToggle';

const Viewer3D = dynamic(() => import('@/components/Viewer3D'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-[#111318] rounded-2xl flex flex-col items-center justify-center text-gray-500 border border-gray-800 animate-pulse">
      <p className="text-sm font-medium">Chargement du visualiseur WebGL...</p>
    </div>
  ),
});

export default function Home() {
  const { fileName } = useQuoteStore();

  return (
    <main className="w-full min-h-screen bg-[#F8F9FA] dark:bg-[#0d0e12] flex flex-col font-sans transition-colors duration-200">
      {/* Premium Header */}
      <header className="w-full bg-white dark:bg-[#12141c] border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 transition-colors mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="relative w-12 h-12">
            <Image src="/logo_transparent.png" alt="Anj Logo" fill className="object-contain drop-shadow-sm" priority />
          </div>
          <div>
            <h1 className="text-lg font-black text-gray-900 dark:text-white tracking-tight">
              Anj<span className="text-blue-600">Quote</span>
            </h1>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 font-semibold uppercase tracking-widest">
              Moteur de fabrication instantanée
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold text-gray-600 dark:text-gray-400">
          <ThemeToggle />
          <Link
            href="/admin"
            className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 hover:text-blue-600 border border-gray-200 dark:border-gray-700 rounded-xl transition-all"
            title="Accéder au panneau d'administration"
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Admin Console</span>
          </Link>
          <span className="hidden sm:inline text-gray-300 dark:text-gray-700">|</span>
          <span className="hidden sm:inline">Support : support@anjquote.com</span>
          <div className="h-4 border-l border-gray-200 dark:border-gray-700 hidden sm:block" />
          <span className="bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-lg text-gray-800 dark:text-gray-300">
            v2.1.0-prod
          </span>
        </div>
      </header>

      {/* Main Responsive Grid Layout */}
      <div className="flex-grow w-full flex flex-col lg:flex-row overflow-hidden">
        {/* Left Column - Configuration Panel (30% width) */}
        <section className="w-full lg:w-[30%] shrink-0 border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-gray-800">
          <ConfiguratorSidebar />
        </section>

        {/* Center Hero Column - WebGL 3D Viewer or Upload Dropzone (50% width) */}
        <section className="flex-grow lg:w-[50%] p-6 bg-gray-50 dark:bg-[#0a0b0f] flex flex-col justify-center items-center">
          {fileName ? (
            <div className="w-full h-full max-w-5xl">
              <Viewer3D />
            </div>
          ) : (
            <div className="w-full h-full max-w-3xl aspect-[4/3] lg:aspect-auto">
              <UploadDropzone />
            </div>
          )}
        </section>

        {/* Right Column - Cost & Checkout Summary (20% width) */}
        <section className="w-full lg:w-[20%] shrink-0 border-t lg:border-t-0 lg:border-l border-gray-200 dark:border-gray-800">
          <PriceSummary />
        </section>
      </div>
    </main>
  );
}
