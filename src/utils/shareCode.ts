import { MapPoint, ShareDuration, ShareSession } from '../types/navigation';

export const DEMO_FRIEND_CODE = 'MAP-7K9';
export const SHARE_REGISTRY_KEY = 'arus_share_registry_v1';
export const SHARE_CHANNEL_NAME = 'arus_live_share_channel_v1';

// 6-character alphanumeric code formatted as XXX-XXX (omits confusing 0/O/1/I)
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function generateShareCode(): string {
  const chars: string[] = [];
  for (let i = 0; i < 6; i++) {
    chars.push(ALPHABET[Math.floor(Math.random() * ALPHABET.length)]);
  }
  return `${chars.slice(0, 3).join('')}-${chars.slice(3).join('')}`;
}

export function normalizeShareCode(raw: string): string {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  if (clean.length <= 3) return clean;
  return `${clean.slice(0, 3)}-${clean.slice(3)}`;
}

export function isValidShareCode(raw: string): boolean {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').length === 6;
}

export function getDurationMs(duration: ShareDuration): number | null {
  switch (duration) {
    case '15m':
      return 15 * 60 * 1000;
    case '1h':
      return 60 * 60 * 1000;
    case '4h':
      return 4 * 60 * 60 * 1000;
    case 'manual':
      return null;
  }
}

export function formatDurationLabel(duration: ShareDuration): string {
  switch (duration) {
    case '15m':
      return '15 menit';
    case '1h':
      return '1 jam';
    case '4h':
      return '4 jam';
    case 'manual':
      return 'Hingga dimatikan';
  }
}

export function formatRemainingTime(expiresAt: number | null, nowMs: number): string {
  if (expiresAt === null) return 'Aktif hingga dimatikan';
  const diffSec = Math.max(0, Math.floor((expiresAt - nowMs) / 1000));
  if (diffSec === 0) return 'Sesi berakhir';
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  if (hrs > 0) return `Sisa ${hrs} j ${mins} mnt`;
  if (mins > 0) return `Sisa ${mins} mnt ${secs.toString().padStart(2, '0')} dtk`;
  return `Sisa ${secs} detik`;
}

export function formatSecondsAgo(updatedAt: number, nowMs: number): string {
  const sec = Math.max(0, Math.floor((nowMs - updatedAt) / 1000));
  if (sec < 2) return 'Diperbarui baru saja';
  if (sec < 60) return `Diperbarui ${sec} detik lalu`;
  const mins = Math.floor(sec / 60);
  return `Diperbarui ${mins} menit lalu`;
}

// LocalStorage registry enabling real cross-tab live sharing & instant revocation
export function readShareRegistry(): Record<string, ShareSession> {
  try {
    const raw = window.localStorage.getItem(SHARE_REGISTRY_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ShareSession>) : {};
  } catch {
    return {};
  }
}

export function writeShareRegistry(registry: Record<string, ShareSession>): void {
  try {
    window.localStorage.setItem(SHARE_REGISTRY_KEY, JSON.stringify(registry));
  } catch {
    // ignore storage errors
  }
}

export function saveShareSession(session: ShareSession): void {
  const reg = readShareRegistry();
  reg[session.code] = session;
  writeShareRegistry(reg);
}

export function revokeShareSession(code: string): void {
  const reg = readShareRegistry();
  if (reg[code]) {
    reg[code] = { ...reg[code], active: false, updatedAt: Date.now() };
    writeShareRegistry(reg);
  }
}

// Sample friend loop path along Jl. Gunawarman / Jl. Senopati / Jl. SCBD
export const DEMO_FRIEND_PATH: Array<{ point: MapPoint; roadName: string }> = [
  { point: { x: 545, y: 760 }, roadName: 'Jl. Senopati' },
  { point: { x: 545, y: 690 }, roadName: 'Jl. Gunawarman' },
  { point: { x: 545, y: 595 }, roadName: 'Jl. Gunawarman' },
  { point: { x: 545, y: 510 }, roadName: 'Kawasan SCBD' },
  { point: { x: 605, y: 495 }, roadName: 'Taman SCBD' },
  { point: { x: 665, y: 495 }, roadName: 'Jl. Suryo' },
  { point: { x: 665, y: 595 }, roadName: 'Jl. Suryo' },
  { point: { x: 665, y: 700 }, roadName: 'Jl. Suryo' },
  { point: { x: 665, y: 760 }, roadName: 'Jl. Senopati' },
  { point: { x: 605, y: 760 }, roadName: 'Jl. Senopati' },
];

export function estimateDistanceKm(a: MapPoint, b: MapPoint): number {
  const px = Math.hypot(a.x - b.x, a.y - b.y);
  return Math.max(0.1, Number((px / 135).toFixed(1)));
}
