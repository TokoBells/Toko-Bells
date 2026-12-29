const FACE_STORAGE_KEY = 'erp_toko_bells_face_profiles_v1';

export interface FaceProfile {
  email: string;
  name: string;
  enrolledAt: string;
  photoDataUrl: string;
  descriptor: number[];
}

export function loadFaceProfiles(): Record<string, FaceProfile> {
  try {
    const raw = window.localStorage.getItem(FACE_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, FaceProfile>;
  } catch {
    return {};
  }
}

export function saveFaceProfiles(map: Record<string, FaceProfile>): void {
  try {
    window.localStorage.setItem(FACE_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function getFaceProfile(email: string): FaceProfile | null {
  const key = email.trim().toLowerCase();
  const all = loadFaceProfiles();
  return all[key] || null;
}

export function saveFaceProfile(profile: FaceProfile): void {
  const key = profile.email.trim().toLowerCase();
  const all = loadFaceProfiles();
  all[key] = profile;
  saveFaceProfiles(all);
}

export function deleteFaceProfile(email: string): void {
  const key = email.trim().toLowerCase();
  const all = loadFaceProfiles();
  delete all[key];
  saveFaceProfiles(all);
}

/**
 * Mengekstrak vektor fitur visual wajah sederhana dari area tengah frame (crop oval 16x16 grayscale ternormalisasi).
 * Berjalan 100% lokal di browser tanpa mengirim foto ke server luar.
 */
export function extractDescriptorFromCanvas(sourceCanvas: HTMLCanvasElement): {
  descriptor: number[];
  brightness: number;
  photoDataUrl: string;
} {
  const sw = sourceCanvas.width;
  const sh = sourceCanvas.height;

  // Crop tengah portrait 60% untuk fokus area wajah
  const cropSize = Math.min(sw, sh) * 0.65;
  const sx = (sw - cropSize) / 2;
  const sy = (sh - cropSize) / 2;

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = 16;
  sampleCanvas.height = 16;
  const sCtx = sampleCanvas.getContext('2d');
  if (!sCtx) {
    return { descriptor: [], brightness: 0, photoDataUrl: '' };
  }
  sCtx.drawImage(sourceCanvas, sx, sy, cropSize, cropSize, 0, 0, 16, 16);
  const imgData = sCtx.getImageData(0, 0, 16, 16).data;

  const rawValues: number[] = [];
  let sum = 0;
  for (let i = 0; i < imgData.length; i += 4) {
    const gray = 0.299 * imgData[i] + 0.587 * imgData[i + 1] + 0.114 * imgData[i + 2];
    rawValues.push(gray);
    sum += gray;
  }

  const mean = sum / Math.max(rawValues.length, 1);
  let varSum = 0;
  for (const v of rawValues) {
    varSum += (v - mean) ** 2;
  }
  const std = Math.sqrt(varSum / Math.max(rawValues.length, 1)) || 1;
  const descriptor = rawValues.map((v) => Number(((v - mean) / std).toFixed(4)));

  // Simpan thumbnail rapi 240x240 untuk pratinjau profil wajah
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = 240;
  thumbCanvas.height = 240;
  const tCtx = thumbCanvas.getContext('2d');
  if (tCtx) {
    tCtx.drawImage(sourceCanvas, sx, sy, cropSize, cropSize, 0, 0, 240, 240);
  }

  return {
    descriptor,
    brightness: mean,
    photoDataUrl: thumbCanvas.toDataURL('image/jpeg', 0.78),
  };
}

/**
 * Menghitung kemiripan kosinus (0–100%) antara dua vektor wajah ternormalisasi.
 */
export function computeFaceSimilarity(descA: number[], descB: number[]): number {
  if (!descA.length || descA.length !== descB.length) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < descA.length; i++) {
    dot += descA[i] * descB[i];
    magA += descA[i] * descA[i];
    magB += descB[i] * descB[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  if (!denom) return 0;
  const cosine = dot / denom; // -1..1
  // Petakan [-0.2..1.0] menjadi persentase yang mudah dibaca [0..100]
  const pct = Math.max(0, Math.min(100, Math.round(((cosine + 0.1) / 1.1) * 100)));
  return pct;
}

export const FACE_MATCH_THRESHOLD = 72;
