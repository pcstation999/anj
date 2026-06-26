'use client';

import React, { useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Center, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useQuoteStore } from '../store/quoteStore';
import { RotateCcw, Box, Eye, Settings, Loader2 } from 'lucide-react';

function CADMockModel({ 
  dimensions, 
  wireframe, 
  process 
}: { 
  dimensions: { x: number; y: number; z: number };
  wireframe: boolean;
  process: string;
}) {
  const scaleFactor = 0.05;
  const width = dimensions.x * scaleFactor;
  const height = dimensions.z * scaleFactor;
  const depth = dimensions.y * scaleFactor;

  const geometry = React.useMemo(() => {
    const shape = new THREE.Shape();
    const w = width;
    const d = depth;
    const radius = Math.min(w, d) * 0.15;

    shape.moveTo(-w/2 + radius, -d/2);
    shape.lineTo(w/2 - radius, -d/2);
    shape.quadraticCurveTo(w/2, -d/2, w/2, -d/2 + radius);
    shape.lineTo(w/2, d/2 - radius);
    shape.quadraticCurveTo(w/2, d/2, w/2 - radius, d/2);
    shape.lineTo(-w/2 + radius, d/2);
    shape.quadraticCurveTo(-w/2, d/2, -w/2, d/2 - radius);
    shape.lineTo(-w/2, -d/2 + radius);
    shape.quadraticCurveTo(-w/2, -d/2, -w/2 + radius, -d/2);

    if (process === 'cnc_machining' || process === '3d_printing') {
      const holeRadius = Math.min(w, d) * 0.12;
      const holePath = new THREE.Path();
      holePath.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
      shape.holes.push(holePath);
    }

    const extrudeSettings = {
      steps: 2,
      depth: height,
      bevelEnabled: true,
      bevelThickness: Math.min(height * 0.1, 0.1),
      bevelSize: Math.min(height * 0.05, 0.05),
      bevelSegments: 3,
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, [width, depth, height, process]);

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
      {wireframe ? (
        <meshBasicMaterial color="#3b82f6" wireframe />
      ) : (
        <meshStandardMaterial
          color={process === 'cnc_machining' ? '#cbd5e1' : process === 'laser_cutting' ? '#475569' : '#3b82f6'}
          roughness={process === 'cnc_machining' ? 0.2 : 0.6}
          metalness={process === 'cnc_machining' ? 0.8 : 0.1}
        />
      )}
    </mesh>
  );
}

function STLRenderModel({
  vertices,
  wireframe,
  process
}: {
  vertices: Float32Array;
  wireframe: boolean;
  process: string;
}) {
  const geometry = React.useMemo(() => {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geom.computeVertexNormals();
    return geom;
  }, [vertices]);

  return (
    <mesh geometry={geometry}>
      {wireframe ? (
        <meshBasicMaterial color="#3b82f6" wireframe />
      ) : (
        <meshStandardMaterial
          color={process === 'cnc_machining' ? '#cbd5e1' : process === 'laser_cutting' ? '#475569' : '#3b82f6'}
          roughness={process === 'cnc_machining' ? 0.2 : 0.6}
          metalness={process === 'cnc_machining' ? 0.8 : 0.1}
        />
      )}
    </mesh>
  );
}

function GLTFRenderModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  
  // Clone the scene to allow multiple uploads without sharing same mutation state
  const clonedScene = React.useMemo(() => {
    const cloned = scene.clone();
    
    // Automatically scale the model to fit within our 3.5 unit viewing box
    const box = new THREE.Box3().setFromObject(cloned);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    if (maxDim > 0) {
      const scale = 3.5 / maxDim;
      cloned.scale.set(scale, scale, scale);
      
      // Also update the useQuoteStore dimensions? No, just visually scale it.
    }
    return cloned;
  }, [scene]);

  return <primitive object={clonedScene} />;
}

export default function Viewer3D() {
  const { modelData, isAnalyzing, selectedProcess } = useQuoteStore();
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [cameraKey, setCameraKey] = useState(0);

  const dimensions = modelData?.dimensions || { x: 80, y: 60, z: 25 };

  const handleResetView = () => {
    setCameraKey((prev) => prev + 1);
  };

  const maxDim = Math.max(dimensions.x, dimensions.y, dimensions.z);
  const uniformScale = modelData?.isGltf ? 1 : (maxDim > 0 ? 3.5 / maxDim : 0.05);

  return (
    <div className="relative w-full h-full bg-[#111318] rounded-2xl overflow-hidden shadow-2xl border border-gray-800 flex flex-col">
      {/* 3D Canvas Top Bar */}
      <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-center pointer-events-none">
        {/* Meta / File Details */}
        <div className="bg-gray-900/90 backdrop-blur-md px-3 py-2 rounded-xl border border-gray-800 pointer-events-auto flex items-center gap-3">
          <Box className="w-5 h-5 text-blue-500" />
          <div>
            <p className="text-xs font-semibold text-gray-200">
              {modelData ? modelData.name : 'Sample_CAD_Part.step'}
            </p>
            <p className="text-[10px] text-gray-400 font-mono">
              {dimensions.x > 0 ? `${dimensions.x} × ${dimensions.y} × ${dimensions.z} mm` : '0 x 0 x 0 mm'}
            </p>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex gap-2 pointer-events-auto">
          <button
            onClick={() => setWireframe((w) => !w)}
            className={`p-2.5 rounded-xl border backdrop-blur-md transition-all ${
              wireframe
                ? 'bg-blue-600 border-blue-500 text-white'
                : 'bg-gray-900/90 border-gray-800 text-gray-400 hover:text-white'
            }`}
            title="Activer/Désactiver le Filaire"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => setAutoRotate((r) => !r)}
            className={`p-2.5 rounded-xl border backdrop-blur-md transition-all ${
              autoRotate
                ? 'bg-blue-600 border-blue-500 text-white'
                : 'bg-gray-900/90 border-gray-800 text-gray-400 hover:text-white'
            }`}
            title="Activer/Désactiver l'Auto-rotation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetView}
            className="p-2.5 rounded-xl border bg-gray-900/90 border-gray-800 text-gray-400 hover:text-white backdrop-blur-md transition-all"
            title="Réinitialiser la vue caméra"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Analysis Scanning Overlay */}
      {isAnalyzing && (
        <div className="absolute inset-0 bg-gray-950/80 backdrop-blur-md z-20 flex flex-col items-center justify-center">
          <div className="relative w-48 h-48 border border-blue-500/20 rounded-xl flex items-center justify-center overflow-hidden">
            <div className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent top-0 animate-scanner-beam shadow-[0_0_15px_rgba(59,130,246,0.8)]" />
            <Box className="w-16 h-16 text-blue-500/40 animate-pulse" />
          </div>
          <div className="mt-6 text-center">
            <div className="flex items-center justify-center gap-2 text-white font-semibold">
              <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
              Analyse de la géométrie
            </div>
            <p className="text-xs text-gray-400 mt-2">Vérification des tolérances, de l'épaisseur des parois et des angles de dépouille...</p>
          </div>
        </div>
      )}

      {/* R3F WebGL Canvas */}
      <div className="w-full flex-grow">
        <Canvas
          key={cameraKey}
          camera={{ position: [5, 4, 5], fov: 45 }}
          gl={{ antialias: true }}
        >
          <color attach="background" args={['#111318']} />
          <ambientLight intensity={0.6} />
          <pointLight position={[10, 10, 10]} intensity={1.5} />
          <directionalLight position={[-10, 10, -5]} intensity={1} />
          
          <Center>
            <group scale={[uniformScale, uniformScale, uniformScale]}>
              <React.Suspense fallback={null}>
                {modelData?.isGltf && modelData?.fileUrl ? (
                  <GLTFRenderModel url={modelData.fileUrl} />
                ) : modelData?.vertices ? (
                  <STLRenderModel
                    vertices={modelData.vertices}
                    wireframe={wireframe}
                    process={selectedProcess}
                  />
                ) : (
                  <CADMockModel
                    dimensions={dimensions}
                    wireframe={wireframe}
                    process={selectedProcess}
                  />
                )}
              </React.Suspense>
            </group>
          </Center>

          <Grid
            renderOrder={-1}
            position={[0, -1.2, 0]}
            args={[10.5, 10.5]}
            cellSize={0.5}
            cellThickness={1}
            cellColor="#1e293b"
            sectionSize={2.5}
            sectionThickness={1.5}
            sectionColor="#334155"
            fadeDistance={25}
            infiniteGrid
          />
          <OrbitControls 
            enableDamping 
            dampingFactor={0.05} 
            maxPolarAngle={Math.PI / 2.1} 
            autoRotate={autoRotate}
            autoRotateSpeed={1.5}
          />
        </Canvas>
      </div>

      {/* Bounding Box Info Overlay for Blender */}
      {modelData?.isBlend && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="bg-gray-900/90 backdrop-blur-md border border-orange-500/20 px-5 py-4 rounded-2xl max-w-xs text-center shadow-xl">
            <span className="text-[10px] bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-bold">
              Scène Blender v{modelData.blendVersion}
            </span>
            <p className="text-xs text-gray-300 font-bold mt-2.5">Scène Complexe Chargée</p>
            <p className="text-[10px] text-gray-400 leading-normal mt-1">
              Limites solides calculées à {dimensions.x} × {dimensions.y} × {dimensions.z} mm. Volume : {modelData.volume} cm³. La validation complète de la hiérarchie sera finalisée lors de la configuration finale de la production.
            </p>
          </div>
        </div>
      )}

      {/* Dimension Helper Badges on screen edges */}
      <div className="bg-[#181a20] border-t border-gray-800 p-4 flex justify-around text-xs font-mono text-gray-400">
        <div>
          <span className="text-blue-500 font-bold">X (Largeur) :</span> {dimensions.x} mm
        </div>
        <div className="border-l border-gray-800 h-4 mx-2" />
        <div>
          <span className="text-blue-500 font-bold">Y (Longueur) :</span> {dimensions.y} mm
        </div>
        <div className="border-l border-gray-800 h-4 mx-2" />
        <div>
          <span className="text-blue-500 font-bold">Z (Hauteur) :</span> {dimensions.z} mm
        </div>
        {modelData && (
          <>
            <div className="border-l border-gray-800 h-4 mx-2" />
            <div>
              <span className="text-emerald-500 font-bold">Volume:</span> {modelData.volume} cm³
            </div>
          </>
        )}
      </div>
    </div>
  );
}
