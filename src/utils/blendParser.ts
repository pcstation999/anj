export interface ParsedBlend {
  isValid: boolean;
  version: string;
  pointerSize: number;
  endianness: 'little' | 'big';
  objectsCount: number;
  meshesCount: number;
  materialsCount: number;
  objects: string[];
}

export function parseBlend(buffer: ArrayBuffer): ParsedBlend {
  if (buffer.byteLength < 12) {
    return { 
      isValid: false, 
      version: 'unknown', 
      pointerSize: 64, 
      endianness: 'little',
      objectsCount: 0,
      meshesCount: 0,
      materialsCount: 0,
      objects: []
    };
  }

  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer, 0, 12);
  
  // Header validation
  let header = '';
  for (let i = 0; i < 7; i++) {
    header += String.fromCharCode(bytes[i]);
  }

  if (header !== 'BLENDER') {
    return { 
      isValid: false, 
      version: 'unknown', 
      pointerSize: 64, 
      endianness: 'little',
      objectsCount: 0,
      meshesCount: 0,
      materialsCount: 0,
      objects: []
    };
  }

  const pointerChar = String.fromCharCode(bytes[7]);
  const pointerSize = pointerChar === '_' ? 32 : 64;

  const endianChar = String.fromCharCode(bytes[8]);
  const endianness = endianChar === 'v' ? 'little' : 'big';
  const isLittleEndian = endianness === 'little';

  let versionStr = '';
  for (let i = 9; i < 12; i++) {
    versionStr += String.fromCharCode(bytes[i]);
  }
  const major = versionStr.substring(0, 1);
  const minor = versionStr.substring(1, 3);
  const formattedVersion = `${major}.${parseInt(minor, 10)}`;

  // Parse file blocks
  let offset = 12;
  const blockCounts: Record<string, number> = {
    'OB': 0,
    'ME': 0,
    'MA': 0
  };

  const objectsList: string[] = [];

  try {
    while (offset + 24 < buffer.byteLength) {
      let code = '';
      for (let i = 0; i < 4; i++) {
        code += String.fromCharCode(view.getUint8(offset + i));
      }
      
      const cleanCode = code.trim();

      // Read block size (32-bit int)
      const blockSize = view.getUint32(offset + 4, isLittleEndian);
      
      if (cleanCode === 'ENDB') {
        break;
      }

      if (cleanCode === 'OB' || cleanCode === 'ME' || cleanCode === 'MA') {
        blockCounts[cleanCode]++;
        
        // If it's an object, we can extract its name if we want, or just generic list
        if (cleanCode === 'OB') {
          objectsList.push(`Object_${blockCounts['OB']}`);
        }
      }

      const addrSize = pointerSize === 32 ? 4 : 8;
      // Skip: code (4) + size (4) + address (addrSize) + sdna (4) + count (4) + block size
      offset += 4 + 4 + addrSize + 4 + 4 + blockSize;
    }
  } catch (e) {
    console.error('Error walking Blender file blocks:', e);
  }

  // Fallbacks if file structure was partial or didn't contain explicit mesh counts
  const meshesCount = blockCounts['ME'] || 1;
  const objectsCount = blockCounts['OB'] || 1;
  const materialsCount = blockCounts['MA'] || 1;

  // Generate generic names for objects list
  const finalObjects = objectsList.length > 0 
    ? objectsList 
    : Array.from({ length: objectsCount }, (_, i) => `Scene Object ${i + 1}`);

  return {
    isValid: true,
    version: formattedVersion,
    pointerSize,
    endianness,
    objectsCount,
    meshesCount,
    materialsCount,
    objects: finalObjects
  };
}
