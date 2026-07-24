import * as THREE from 'three';

/**
 * Generates a procedural stone/rock normal map using multi-octave noise.
 * The texture is created once via an offscreen canvas and cached.
 * 
 * Strategy:
 * 1. Generate a heightmap using layered pseudo-noise (3 octaves)
 * 2. Convert heightmap to tangent-space normal map via Sobel filter
 * 3. Return as THREE.CanvasTexture with RepeatWrapping
 */

let cachedTexture: THREE.CanvasTexture | null = null;

// Simple hash-based pseudo-random for deterministic noise
function hash(x: number, y: number): number {
  let h = x * 374761393 + y * 668265263;
  h = (h ^ (h >> 13)) * 1274126177;
  h = h ^ (h >> 16);
  return (h & 0x7fffffff) / 0x7fffffff;
}

// Smoothed value noise
function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;

  // Smoothstep interpolation
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const n00 = hash(ix, iy);
  const n10 = hash(ix + 1, iy);
  const n01 = hash(ix, iy + 1);
  const n11 = hash(ix + 1, iy + 1);

  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;

  return nx0 + (nx1 - nx0) * sy;
}

// Multi-octave fractal noise
function fractalNoise(x: number, y: number, octaves: number): number {
  let value = 0;
  let amplitude = 1;
  let frequency = 1;
  let maxValue = 0;

  for (let i = 0; i < octaves; i++) {
    value += smoothNoise(x * frequency, y * frequency) * amplitude;
    maxValue += amplitude;
    amplitude *= 0.5;
    frequency *= 2.2;
  }

  return value / maxValue;
}

function generateHeightmap(size: number): Float32Array {
  const data = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Layer 1: Coarse cracks (low frequency, high amplitude)
      const coarse = fractalNoise(x * 0.015 + 42.7, y * 0.015 + 13.3, 4);
      
      // Layer 2: Medium detail
      const medium = fractalNoise(x * 0.04 + 97.1, y * 0.04 + 51.8, 3);
      
      // Layer 3: Fine grain
      const fine = fractalNoise(x * 0.12 + 7.2, y * 0.12 + 83.5, 2);

      // Combine with crack-like thresholding on coarse layer
      const crackiness = Math.pow(Math.abs(coarse - 0.5) * 2, 0.6);
      
      data[y * size + x] = crackiness * 0.5 + medium * 0.35 + fine * 0.15;
    }
  }

  return data;
}

function heightmapToNormalMap(heightmap: Float32Array, size: number, strength: number): ImageData {
  const imageData = new ImageData(size, size);
  const pixels = imageData.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Sobel filter for normal computation
      const tl = heightmap[((y - 1 + size) % size) * size + ((x - 1 + size) % size)];
      const t  = heightmap[((y - 1 + size) % size) * size + x];
      const tr = heightmap[((y - 1 + size) % size) * size + ((x + 1) % size)];
      const l  = heightmap[y * size + ((x - 1 + size) % size)];
      const r  = heightmap[y * size + ((x + 1) % size)];
      const bl = heightmap[((y + 1) % size) * size + ((x - 1 + size) % size)];
      const b  = heightmap[((y + 1) % size) * size + x];
      const br = heightmap[((y + 1) % size) * size + ((x + 1) % size)];

      // Sobel operators
      const dX = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dY = (bl + 2 * b + br) - (tl + 2 * t + tr);

      // Construct normal vector
      const nx = -dX * strength;
      const ny = -dY * strength;
      const nz = 1.0;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);

      // Encode as RGB [0,255] — tangent-space normal map convention
      const idx = (y * size + x) * 4;
      pixels[idx]     = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      pixels[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      pixels[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      pixels[idx + 3] = 255;
    }
  }

  return imageData;
}

export function getStoneNormalMap(): THREE.CanvasTexture {
  if (cachedTexture) return cachedTexture;

  const size = 512;
  const heightmap = generateHeightmap(size);
  const normalImageData = heightmapToNormalMap(heightmap, size, 3.0);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.putImageData(normalImageData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);

  cachedTexture = texture;
  return texture;
}
