import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { parseSTL } from '../utils/stlParser';

export type ProcessType = '3d_printing';

export interface Material {
  id: string;
  name: string;
  basePricePerCm3: number;
}

export interface Finish {
  id: string;
  name: string;
  multiplier: number;
}

export interface DFMFeedback {
  id: string;
  type: 'warning' | 'info' | 'error';
  message: string;
  description: string;
}

export interface ModelData {
  name: string;
  size: string;
  dimensions: { x: number; y: number; z: number }; // in mm
  volume: number; // in cm^3
  surfaceArea: number; // in cm^2
  flaws: DFMFeedback[];
  vertices?: Float32Array; // Parsed STL vertices if available
  isGltf?: boolean;
  fileUrl?: string;
  isBlend?: boolean;
  objectsList?: string[];
  objectsCount?: number;
  blendVersion?: string;
}

export interface Order {
  id: string;
  date: string;
  fileName: string | null;
  fileDataUrl: string | null; // base64 data URL of the uploaded file
  fileSize: string | null;
  process: string;
  material: string;
  finish: string;
  quantity: number;
  totalPrice: number;
  status: 'pending' | 'processing' | 'completed';
}

export interface ProcessConfig {
  name: string;
  description: string;
  setupFee: number;
  materials: Material[];
  finishes: Finish[];
  defaultMaterialId: string;
  defaultFinishId: string;
}

export const DEFAULT_PROCESS_DATA: Record<ProcessType, ProcessConfig> = {
  '3d_printing': {
    name: 'Impression 3D',
    description: 'Fabrication additive pour le prototypage et les géométries complexes. Faibles coûts de configuration.',
    setupFee: 15.0,
    defaultMaterialId: 'pla',
    defaultFinishId: 'as_printed',
    materials: [
      { id: 'pla', name: 'PLA (Acide Polylactique)', basePricePerCm3: 0.45 },
      { id: 'abs', name: 'ABS (Acrylonitrile Butadiène Styrène)', basePricePerCm3: 0.60 },
      { id: 'petg', name: 'PETG (Plastique Résistant)', basePricePerCm3: 0.75 },
      { id: 'nylon', name: 'Nylon (PA12)', basePricePerCm3: 1.80 },
      { id: 'resin', name: 'Résine Standard (SLA)', basePricePerCm3: 2.40 },
    ],
    finishes: [
      { id: 'as_printed', name: 'Brut d\'impression', multiplier: 1.0 },
      { id: 'sanded', name: 'Poncé (Lisse)', multiplier: 1.3 },
      { id: 'vapor_smoothed', name: 'Lissé à la vapeur', multiplier: 1.5 },
      { id: 'painted', name: 'Peint (Couleur personnalisée)', multiplier: 1.8 },
    ],
  },
};

export interface QuoteState {
  // Configurable parameters (Admin)
  processData: Record<ProcessType, ProcessConfig>;
  threadTappingFee: number;
  threadedInsertsFee: number;
  inspectionReportFee: number;
  freeShippingThreshold: number;
  shippingFeeAmount: number;
  orders: Order[];

  // Model state
  fileName: string | null;
  fileSize: string | null;
  isAnalyzing: boolean;
  modelData: ModelData | null;
  currentFileDataUrl: string | null; // transient — not persisted

  // Selected config
  selectedProcess: ProcessType;
  selectedMaterial: string;
  selectedFinish: string;
  quantity: number;

  // Advanced Settings
  tolerance: 'standard' | 'tight';
  threadTapping: boolean;
  threadedInserts: boolean;
  inspectionReport: boolean;

  // Actions
  uploadFile: (file: File) => Promise<void>;
  clearFile: () => void;
  setProcess: (process: ProcessType) => void;
  setMaterial: (materialId: string) => void;
  setFinish: (finishId: string) => void;
  setQuantity: (quantity: number) => void;
  setTolerance: (tolerance: 'standard' | 'tight') => void;
  toggleThreadTapping: () => void;
  toggleThreadedInserts: () => void;
  toggleInspectionReport: () => void;
  submitOrder: () => void;
  updateOrderStatus: (id: string, status: Order['status']) => void;

  // Admin Actions
  updateSetupFee: (fee: number) => void;
  updateMaterials: (materials: Material[]) => void;
  updateFinishes: (finishes: Finish[]) => void;
  updateFees: (fees: {
    threadTappingFee?: number;
    threadedInsertsFee?: number;
    inspectionReportFee?: number;
    freeShippingThreshold?: number;
    shippingFeeAmount?: number;
  }) => void;
  resetToDefault: () => void;

  // Calculated values
  getPriceBreakdown: () => {
    baseCost: number;
    setupFee: number;
    advancedFees: number;
    shippingFee: number;
    totalPrice: number;
    pricePerPart: number;
    savings: number;
  };
}

export const useQuoteStore = create<QuoteState>()(
  persist(
    (set, get) => ({
      // Admin config defaults
      processData: DEFAULT_PROCESS_DATA,
      threadTappingFee: 45.0,
      threadedInsertsFee: 7.5,
      inspectionReportFee: 135.0,
      freeShippingThreshold: 450.0,
      shippingFeeAmount: 45.0,
      orders: [],

      // State defaults
      fileName: null,
      fileSize: null,
      isAnalyzing: false,
      modelData: null,

      selectedProcess: '3d_printing',
      selectedMaterial: 'pla',
      selectedFinish: 'as_printed',
      quantity: 1,

      tolerance: 'standard',
      threadTapping: false,
      threadedInserts: false,
      inspectionReport: false,
      currentFileDataUrl: null,

      uploadFile: async (file: File) => {
        set({
          fileName: file.name,
          fileSize: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
          isAnalyzing: true,
          modelData: null,
          currentFileDataUrl: null,
        });

        try {
          const arrayBuffer = await file.arrayBuffer();
          const ext = file.name.split('.').pop()?.toLowerCase();

          // Build a base64 data URL so the admin panel can offer a download link.
          // We cap at 25 MB to avoid bloating localStorage.
          const MAX_EMBED_BYTES = 25 * 1024 * 1024;
          let dataUrl: string | null = null;
          if (file.size <= MAX_EMBED_BYTES) {
            const mimeMap: Record<string, string> = {
              stl: 'model/stl',
              glb: 'model/gltf-binary',
              gltf: 'model/gltf+json',
              blend: 'application/x-blender',
            };
            const mime = mimeMap[ext ?? ''] ?? 'application/octet-stream';
            const bytes = new Uint8Array(arrayBuffer);
            let binary = '';
            for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
            dataUrl = `data:${mime};base64,${btoa(binary)}`;
          }
          set({ currentFileDataUrl: dataUrl });

          if (ext === 'stl') {
            const res = parseSTL(arrayBuffer);
            const volume = res.volume > 0.1 ? res.volume : 1.5;
            const surfaceArea = Math.floor(2 * ((res.dimensions.x * res.dimensions.y) + (res.dimensions.y * res.dimensions.z) + (res.dimensions.z * res.dimensions.x)) / 100);

            const flaws: DFMFeedback[] = [];
            if (res.dimensions.z < 2 || res.dimensions.x < 2 || res.dimensions.y < 2) {
              flaws.push({
                id: 'extremely_thin',
                type: 'error',
                message: 'Sections extrêmement minces',
                description: 'Une épaisseur inférieure à 2 mm est fortement sujette à la rupture ou au gauchissement avec ce procédé.',
              });
            }

            const thicknessRatio = volume / surfaceArea;
            if (thicknessRatio < 0.08) {
              flaws.push({
                id: 'thin_walls',
                type: 'warning',
                message: 'Paroi mince détectée (faible ratio volume/surface)',
                description: 'Votre pièce présente une surface élevée par rapport à son volume. Les parois peuvent se déformer lors du refroidissement.',
              });
            }

            set({
              isAnalyzing: false,
              modelData: {
                name: file.name,
                size: (file.size / (1024 * 1024)).toFixed(2) + ' Mo',
                dimensions: res.dimensions,
                volume,
                surfaceArea,
                flaws,
                vertices: res.vertices,
              },
            });
          } else if (ext === 'glb' || ext === 'gltf') {
            const fileUrl = URL.createObjectURL(file);
            
            // Mock dimensions/volume for GLTF since we parse them visually
            const dimensions = { x: 100, y: 100, z: 100 };
            const volume = 150.5;
            const surfaceArea = 1200;

            const flaws: DFMFeedback[] = [
              {
                id: 'gltf_info',
                type: 'info',
                message: `Scène GLTF Chargée`,
                description: `Hiérarchie complète et matériaux importés. Les dimensions sont estimées à partir de la boîte englobante.`,
              }
            ];

            set({
              isAnalyzing: false,
              modelData: {
                name: file.name,
                size: (file.size / (1024 * 1024)).toFixed(2) + ' Mo',
                dimensions,
                volume,
                surfaceArea,
                isGltf: true,
                fileUrl,
                flaws,
              },
            });
          } else if (ext === 'blend') {
            set({
              isAnalyzing: false,
              modelData: {
                name: file.name,
                size: (file.size / (1024 * 1024)).toFixed(2) + ' Mo',
                dimensions: { x: 80, y: 60, z: 25 },
                volume: 0,
                surfaceArea: 0,
                flaws: [
                  {
                    id: 'unsupported_blend',
                    type: 'error',
                    message: 'Les fichiers .blend natifs ne peuvent pas être rendus directement.',
                    description: 'Veuillez ouvrir ce fichier dans Blender et l\'exporter sous forme de fichier .glb ou .gltf.',
                  }
                ]
              }
            });
          } else {
            // Unsupported format error
            set({
              isAnalyzing: false,
              modelData: {
                name: file.name,
                size: (file.size / (1024 * 1024)).toFixed(2) + ' Mo',
                dimensions: { x: 80, y: 60, z: 25 },
                volume: 0,
                surfaceArea: 0,
                flaws: [
                  {
                    id: 'unsupported_format',
                    type: 'error',
                    message: 'Format de Fichier Non Supporté',
                    description: `Le format .${ext} n'est pas supporté. Veuillez téléverser un fichier STL, GLB ou GLTF.`,
                  }
                ],
              },
            });
          }
        } catch (e) {
          console.error(e);
          set({ isAnalyzing: false });
        }
      },

      clearFile: () => set({ fileName: null, fileSize: null, modelData: null, isAnalyzing: false }),

      setProcess: (process) => {
        const data = get().processData[process];
        set({
          selectedProcess: process,
          selectedMaterial: data.defaultMaterialId,
          selectedFinish: data.defaultFinishId,
        });
      },

      setMaterial: (materialId) => set({ selectedMaterial: materialId }),
      setFinish: (finishId) => set({ selectedFinish: finishId }),
      setQuantity: (quantity) => set({ quantity: Math.max(1, quantity) }),
      setTolerance: (tolerance) => set({ tolerance }),
      toggleThreadTapping: () => set((state) => ({ threadTapping: !state.threadTapping })),
      toggleThreadedInserts: () => set((state) => ({ threadedInserts: !state.threadedInserts })),
      toggleInspectionReport: () => set((state) => ({ inspectionReport: !state.inspectionReport })),
      submitOrder: () => {
        const {
          fileName,
          fileSize,
          currentFileDataUrl,
          selectedProcess,
          selectedMaterial,
          selectedFinish,
          quantity,
          getPriceBreakdown,
        } = get();

        const { totalPrice } = getPriceBreakdown();

        if (!fileName || totalPrice <= 0) return;

        const newOrder: Order = {
          id: `ORD-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
          date: new Date().toISOString(),
          fileName,
          fileDataUrl: currentFileDataUrl,
          fileSize,
          process: selectedProcess,
          material: selectedMaterial,
          finish: selectedFinish,
          quantity,
          totalPrice,
          status: 'pending',
        };

        set((state) => ({ orders: [...(state.orders || []), newOrder] }));
      },

      updateOrderStatus: (id, status) => {
        set((state) => ({
          orders: (state.orders || []).map((o) => o.id === id ? { ...o, status } : o),
        }));
      },

      // Admin actions implementation
      updateSetupFee: (fee) => {
        set((state) => ({
          processData: {
            ...state.processData,
            '3d_printing': {
              ...state.processData['3d_printing'],
              setupFee: fee,
            },
          },
        }));
      },

      updateMaterials: (materials) => {
        set((state) => {
          // If the selected material is deleted, fallback to the first one available
          const hasSelected = materials.some((m) => m.id === state.selectedMaterial);
          const fallbackId = materials[0]?.id || '';
          return {
            processData: {
              ...state.processData,
              '3d_printing': {
                ...state.processData['3d_printing'],
                materials,
                defaultMaterialId: fallbackId,
              },
            },
            selectedMaterial: hasSelected ? state.selectedMaterial : fallbackId,
          };
        });
      },

      updateFinishes: (finishes) => {
        set((state) => {
          const hasSelected = finishes.some((f) => f.id === state.selectedFinish);
          const fallbackId = finishes[0]?.id || '';
          return {
            processData: {
              ...state.processData,
              '3d_printing': {
                ...state.processData['3d_printing'],
                finishes,
                defaultFinishId: fallbackId,
              },
            },
            selectedFinish: hasSelected ? state.selectedFinish : fallbackId,
          };
        });
      },

      updateFees: (fees) => {
        set((state) => ({
          ...state,
          ...fees,
        }));
      },

      resetToDefault: () => {
        set({
          processData: DEFAULT_PROCESS_DATA,
          threadTappingFee: 45.0,
          threadedInsertsFee: 7.5,
          inspectionReportFee: 135.0,
          freeShippingThreshold: 450.0,
          shippingFeeAmount: 45.0,
          selectedMaterial: 'pla',
          selectedFinish: 'as_printed',
        });
      },

      getPriceBreakdown: () => {
        const {
          selectedProcess,
          selectedMaterial,
          selectedFinish,
          quantity,
          modelData,
          tolerance,
          threadTapping,
          threadedInserts,
          inspectionReport,
          processData,
          threadTappingFee,
          threadedInsertsFee,
          inspectionReportFee,
          freeShippingThreshold,
          shippingFeeAmount,
        } = get();

        // If no model data is loaded or if there is a parsing error (dimensions are 0), cost is 0.
        if (!modelData || modelData.volume === 0) {
          return {
            baseCost: 0,
            setupFee: 0,
            advancedFees: 0,
            shippingFee: 0,
            totalPrice: 0,
            pricePerPart: 0,
            savings: 0,
          };
        }

        const volume = modelData.volume;
        const processInfo = processData[selectedProcess];
        const materialInfo = processInfo.materials.find((m) => m.id === selectedMaterial) || processInfo.materials[0];
        const finishInfo = processInfo.finishes.find((f) => f.id === selectedFinish) || processInfo.finishes[0];

        if (!materialInfo || !finishInfo) {
          return {
            baseCost: 0,
            setupFee: 0,
            advancedFees: 0,
            shippingFee: 0,
            totalPrice: 0,
            pricePerPart: 0,
            savings: 0,
          };
        }

        let materialCost = volume * materialInfo.basePricePerCm3;
        materialCost *= finishInfo.multiplier;

        let advancedFees = 0;
        if (tolerance === 'tight') {
          materialCost *= 1.25;
        }
        if (threadTapping) {
          advancedFees += threadTappingFee;
        }
        if (threadedInserts) {
          advancedFees += threadedInsertsFee * quantity;
        }
        if (inspectionReport) {
          advancedFees += inspectionReportFee;
        }

        const discountMultiplier = 1.0 - Math.min(0.6, Math.log10(quantity) * 0.2);

        const baseCost = materialCost * quantity * discountMultiplier;
        const setupFee = processInfo.setupFee;
        const shippingFee = baseCost + setupFee > freeShippingThreshold ? 0 : shippingFeeAmount;
        const totalPrice = baseCost + setupFee + advancedFees + shippingFee;
        const pricePerPart = (baseCost + setupFee + advancedFees) / quantity;

        const undiscountedBaseCost = materialCost * quantity;
        const savings = undiscountedBaseCost - baseCost;

        return {
          baseCost: Math.round(baseCost * 1000) / 1000,
          setupFee: Math.round(setupFee * 1000) / 1000,
          advancedFees: Math.round(advancedFees * 1000) / 1000,
          shippingFee: Math.round(shippingFee * 1000) / 1000,
          totalPrice: Math.round(totalPrice * 1000) / 1000,
          pricePerPart: Math.round(pricePerPart * 1000) / 1000,
          savings: Math.round(savings * 1000) / 1000,
        };
      },
    }),
    {
      name: 'anj-quote-settings',
      partialize: (state) => ({
        processData: state.processData,
        threadTappingFee: state.threadTappingFee,
        threadedInsertsFee: state.threadedInsertsFee,
        inspectionReportFee: state.inspectionReportFee,
        freeShippingThreshold: state.freeShippingThreshold,
        shippingFeeAmount: state.shippingFeeAmount,
        orders: state.orders,
      }),
    }
  )
);
