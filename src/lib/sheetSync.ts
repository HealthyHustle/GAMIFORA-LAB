import { getLevel } from '../data/levels';
import { currentLevel, passedCount, totalPoints } from './progress';
import type { Progress, User } from '../types';

export interface PlayerSheetRow {
  login: string;
  namaAkun: string;
  levelPermainan: string;
  xpDiperoleh: number;
  waktuUpdate: string;
}

const SHEET_LOG_KEY = 'gamifora:v1:sheet_rows';

export function getSpreadsheetWebhookUrl(): string {
  const raw = import.meta.env.VITE_SPREADSHEET_WEBHOOK_URL;
  return typeof raw === 'string' ? raw.trim() : '';
}

export function formatLevelLabel(progress: Progress): string {
  const cur = currentLevel(progress);
  if (!cur) return 'Selesai Semua (Level 4)';
  const def = getLevel(cur);
  const passed = passedCount(progress);
  return def ? `Level ${cur} - ${def.title} (Lulus ${passed}/4)` : `Level ${cur}`;
}

export function buildSheetRow(user: User, progress: Progress): PlayerSheetRow {
  return {
    login: user.email,
    namaAkun: user.name,
    levelPermainan: formatLevelLabel(progress),
    xpDiperoleh: totalPoints(progress),
    waktuUpdate: new Date().toLocaleString('id-ID', {
      dateStyle: 'short',
      timeStyle: 'short',
    }),
  };
}

export function loadLocalSheetRows(): PlayerSheetRow[] {
  try {
    const raw = window.localStorage.getItem(SHEET_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PlayerSheetRow[]) : [];
  } catch {
    return [];
  }
}

function saveLocalSheetRow(row: PlayerSheetRow): void {
  try {
    const rows = loadLocalSheetRows();
    const idx = rows.findIndex((r) => r.login.toLowerCase() === row.login.toLowerCase());
    if (idx >= 0) {
      rows[idx] = row;
    } else {
      rows.push(row);
    }
    window.localStorage.setItem(SHEET_LOG_KEY, JSON.stringify(rows));
  } catch {
  }
}

export function syncPlayerToSpreadsheet(
  user: User,
  progress: Progress,
  event: 'login' | 'progress' | 'reset',
): void {
  const row = buildSheetRow(user, progress);
  saveLocalSheetRow(row);

  const webhookUrl = getSpreadsheetWebhookUrl();
  if (!webhookUrl) {
    if (import.meta.env.DEV) {
      console.warn(
        '[GAMIFORA] VITE_SPREADSHEET_WEBHOOK_URL belum diisi di .env.local — data hanya tersimpan lokal, belum dikirim ke Google Spreadsheet.',
      );
    }
    return;
  }

  const payload = {
    event,
    login: row.login,
    nama_akun: row.namaAkun,
    level_permainan: row.levelPermainan,
    xp_diperoleh: row.xpDiperoleh,
    waktu_update: row.waktuUpdate,
  };

  void fetch(webhookUrl, {
    method: 'POST',
    mode: 'no-cors',
    keepalive: true,
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  }).catch(() => {
  });
}

function csvEscape(val: string | number): string {
  const s = String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportSpreadsheetCsv(): string {
  const rows = loadLocalSheetRows();
  const header = ['Login', 'Nama Akun', 'Level Permainan', 'XP yang Diperoleh', 'Waktu Update'];
  const lines = [
    header.map(csvEscape).join(','),
    ...rows.map((r) =>
      [r.login, r.namaAkun, r.levelPermainan, r.xpDiperoleh, r.waktuUpdate].map(csvEscape).join(','),
    ),
  ];
  return `\uFEFF${lines.join('\r\n')}`;
}
