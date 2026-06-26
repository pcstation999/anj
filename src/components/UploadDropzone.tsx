'use client';

import React, { useState } from 'react';
import { useQuoteStore } from '../store/quoteStore';
import { UploadCloud, FileCode } from 'lucide-react';

export default function UploadDropzone() {
  const { uploadFile, isAnalyzing } = useQuoteStore();
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      uploadFile(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      uploadFile(file);
    }
  };

  return (
    <div
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      className={`w-full h-full flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-2xl transition-all relative overflow-hidden cursor-pointer ${
        isDragActive
          ? 'border-blue-500 bg-blue-950/20 scale-[0.99]'
          : 'border-gray-700 bg-[#0f1115] hover:border-gray-500'
      }`}
    >
      {/* Upload background grid / particles */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

      <input
        type="file"
        id="cad-upload"
        className="hidden"
        accept=".stl,.glb,.gltf,.blend"
        onChange={handleFileInput}
        disabled={isAnalyzing}
      />

      <label
        htmlFor="cad-upload"
        className="w-full max-w-lg flex flex-col items-center text-center z-10 cursor-pointer"
      >
        <div className="p-5 bg-gray-900/80 border border-gray-800 rounded-2xl shadow-lg mb-6">
          <UploadCloud className={`w-10 h-10 transition-colors ${isDragActive ? 'text-blue-400' : 'text-gray-400'}`} />
        </div>

        <h3 className="text-xl font-bold text-gray-200">
          {isDragActive ? 'Déposez votre fichier ici !' : 'Téléversez votre fichier CAO 3D ou Scène'}
        </h3>
        <p className="text-sm text-gray-400 mt-2.5">
          Glissez-déposez votre fichier n'importe où dans cette zone, ou{' '}
          <span className="text-blue-500 font-bold hover:underline">parcourez vos fichiers</span>
        </p>

        {/* Accepted File Formats Grid */}
        <div className="grid grid-cols-2 gap-4 mt-8 w-full max-w-xs">
          {['STL (Binaire/ASCII)', 'GLTF/GLB (Scène Web)'].map((format) => (
            <div
              key={format}
              className="flex flex-col items-center p-3.5 bg-gray-900/40 border border-gray-800 rounded-xl hover:border-gray-700 transition-colors"
            >
              <FileCode className="w-5 h-5 text-gray-500 mb-1.5" />
              <span className="text-[10px] font-bold text-gray-400 font-mono text-center leading-normal">
                {format}
              </span>
            </div>
          ))}
        </div>
      </label>
    </div>
  );
}
