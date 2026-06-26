export interface ParsedSTL {
  vertices: Float32Array;
  volume: number; // in cm^3 (derived from mm^3)
  dimensions: { x: number; y: number; z: number }; // in mm
}

export function parseSTL(buffer: ArrayBuffer): ParsedSTL {
  const isBinary = checkIsBinary(buffer);
  
  if (isBinary) {
    return parseBinarySTL(buffer);
  } else {
    return parseAsciiSTL(buffer);
  }
}

function checkIsBinary(buffer: ArrayBuffer): boolean {
  // ASCII STL files begin with "solid"
  if (buffer.byteLength < 84) return false;
  
  const reader = new FileReader();
  const bytes = new Uint8Array(buffer, 0, 5);
  let startString = '';
  for (let i = 0; i < 5; i++) {
    startString += String.fromCharCode(bytes[i]);
  }
  
  if (startString === 'solid') {
    // Some binary files also put "solid" in their header, double check length
    const view = new DataView(buffer);
    const numTriangles = view.getUint32(80, true);
    const expectedSize = 80 + 4 + numTriangles * 50;
    // If the size matches the binary format formula, it's binary
    if (buffer.byteLength === expectedSize) {
      return true;
    }
    return false;
  }
  
  return true;
}

function parseBinarySTL(buffer: ArrayBuffer): ParsedSTL {
  const view = new DataView(buffer);
  const numTriangles = view.getUint32(80, true);
  
  // Each triangle is 50 bytes:
  // 12 bytes normal (3 x float)
  // 36 bytes vertices (3 vertices x 3 floats)
  // 2 bytes attribute byte count
  
  const vertices = new Float32Array(numTriangles * 9);
  let offset = 84;
  
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  let totalVolume = 0;
  
  for (let i = 0; i < numTriangles; i++) {
    if (offset + 50 > buffer.byteLength) break;
    
    // Skip normal (12 bytes)
    offset += 12;
    
    // Read vertices
    const x1 = view.getFloat32(offset, true);
    const y1 = view.getFloat32(offset + 4, true);
    const z1 = view.getFloat32(offset + 8, true);
    
    const x2 = view.getFloat32(offset + 12, true);
    const y2 = view.getFloat32(offset + 16, true);
    const z2 = view.getFloat32(offset + 20, true);
    
    const x3 = view.getFloat32(offset + 24, true);
    const y3 = view.getFloat32(offset + 28, true);
    const z3 = view.getFloat32(offset + 32, true);
    
    offset += 36;
    
    // Skip attributes (2 bytes)
    offset += 2;
    
    // Store in vertices array
    const vIndex = i * 9;
    vertices[vIndex] = x1;
    vertices[vIndex + 1] = y1;
    vertices[vIndex + 2] = z1;
    vertices[vIndex + 3] = x2;
    vertices[vIndex + 4] = y2;
    vertices[vIndex + 5] = z2;
    vertices[vIndex + 6] = x3;
    vertices[vIndex + 7] = y3;
    vertices[vIndex + 8] = z3;
    
    // Bounding Box
    minX = Math.min(minX, x1, x2, x3);
    maxX = Math.max(maxX, x1, x2, x3);
    minY = Math.min(minY, y1, y2, y3);
    maxY = Math.max(maxY, y1, y2, y3);
    minZ = Math.min(minZ, z1, z2, z3);
    maxZ = Math.max(maxZ, z1, z2, z3);
    
    // Tetrahedron volume calculation
    totalVolume += (
      -x3 * y2 * z1 +
      x2 * y3 * z1 +
      x3 * y1 * z2 -
      x1 * y3 * z2 -
      x2 * y1 * z3 +
      x1 * y2 * z3
    );
  }
  
  // Divide by 6 to get final volume in mm^3, then convert to cm^3 (/ 1000)
  const volumeCm3 = Math.abs(totalVolume / 6.0) / 1000.0;
  
  return {
    vertices,
    volume: Math.round(volumeCm3 * 100) / 100,
    dimensions: {
      x: Math.round(Math.abs(maxX - minX) * 10) / 10,
      y: Math.round(Math.abs(maxY - minY) * 10) / 10,
      z: Math.round(Math.abs(maxZ - minZ) * 10) / 10,
    },
  };
}

function parseAsciiSTL(buffer: ArrayBuffer): ParsedSTL {
  const textDecoder = new TextDecoder('utf-8');
  const text = textDecoder.decode(buffer);
  
  // Regular expressions to capture vertex lines
  const vertexRegex = /vertex\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)/gi;
  
  const verticesList: number[] = [];
  let match;
  
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  
  while ((match = vertexRegex.exec(text)) !== null) {
    const x = parseFloat(match[1]);
    const y = parseFloat(match[2]);
    const z = parseFloat(match[3]);
    
    verticesList.push(x, y, z);
    
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  }
  
  const vertices = new Float32Array(verticesList);
  const numTriangles = vertices.length / 9;
  
  let totalVolume = 0;
  for (let i = 0; i < numTriangles; i++) {
    const vIndex = i * 9;
    const x1 = vertices[vIndex];
    const y1 = vertices[vIndex + 1];
    const z1 = vertices[vIndex + 2];
    
    const x2 = vertices[vIndex + 3];
    const y2 = vertices[vIndex + 4];
    const z2 = vertices[vIndex + 5];
    
    const x3 = vertices[vIndex + 6];
    const y3 = vertices[vIndex + 7];
    const z3 = vertices[vIndex + 8];
    
    totalVolume += (
      -x3 * y2 * z1 +
      x2 * y3 * z1 +
      x3 * y1 * z2 -
      x1 * y3 * z2 -
      x2 * y1 * z3 +
      x1 * y2 * z3
    );
  }
  
  const volumeCm3 = Math.abs(totalVolume / 6.0) / 1000.0;
  
  return {
    vertices,
    volume: Math.round(volumeCm3 * 100) / 100,
    dimensions: {
      x: Math.round(Math.abs(maxX - minX) * 10) / 10,
      y: Math.round(Math.abs(maxY - minY) * 10) / 10,
      z: Math.round(Math.abs(maxZ - minZ) * 10) / 10,
    },
  };
}
