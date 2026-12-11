import { Preferences } from '@capacitor/preferences';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';
import { Agreement, Permit } from '../types';

const KEY_AGREEMENTS = 'agreements';
const KEY_PERMITS = 'permits';

// Preferences = penyimpanan native Android (SharedPreferences) -> data tersimpan permanen di HP.
// Di browser otomatis memakai localStorage.
async function read<T>(key: string): Promise<T | null> {
  const { value } = await Preferences.get({ key });
  if (value) {
    try { return JSON.parse(value) as T; } catch { /* abaikan data rusak */ }
  }
  // migrasi dari versi web lama (localStorage)
  const legacy = localStorage.getItem(key);
  if (legacy) {
    try { return JSON.parse(legacy) as T; } catch { /* abaikan */ }
  }
  return null;
}

export const loadAgreements = () => read<Agreement[]>(KEY_AGREEMENTS);
export const loadPermits = () => read<Permit[]>(KEY_PERMITS);

export const saveAgreements = (data: Agreement[]) =>
  Preferences.set({ key: KEY_AGREEMENTS, value: JSON.stringify(data) });
export const savePermits = (data: Permit[]) =>
  Preferences.set({ key: KEY_PERMITS, value: JSON.stringify(data) });

export const getLastSeenVersion = async (): Promise<string | null> =>
  (await Preferences.get({ key: 'lastSeenVersion' })).value;
export const setLastSeenVersion = (v: string) => Preferences.set({ key: 'lastSeenVersion', value: v });

export const clearAll = async () => {
  await Preferences.remove({ key: KEY_AGREEMENTS });
  await Preferences.remove({ key: KEY_PERMITS });
  localStorage.removeItem(KEY_AGREEMENTS);
  localStorage.removeItem(KEY_PERMITS);
};

// ---------- Cadangan data (backup) ----------
export interface BackupFile {
  app: 'monitoring-pks';
  version: 1;
  exportedAt: string;
  agreements: Agreement[];
  permits: Permit[];
}

// Simpan teks sebagai file: di Android dibuka lembar "Bagikan" (Drive, WhatsApp, Files, dll),
// di Windows/browser langsung diunduh.
export async function saveTextFile(name: string, content: string, mime: string) {
  if (Capacitor.isNativePlatform()) {
    const res = await Filesystem.writeFile({
      path: name,
      data: content,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    await Share.share({ title: name, url: res.uri, dialogTitle: 'Simpan file' });
  } else {
    const url = URL.createObjectURL(new Blob([content], { type: `${mime};charset=utf-8` }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

// Simpan file biner (mis. .xlsx): Android -> lembar "Bagikan", Windows/browser -> diunduh.
export async function saveBinaryFile(name: string, data: Uint8Array, mime: string) {
  if (Capacitor.isNativePlatform()) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < data.length; i += chunk) {
      bin += String.fromCharCode(...data.subarray(i, i + chunk));
    }
    const res = await Filesystem.writeFile({ path: name, data: btoa(bin), directory: Directory.Cache });
    await Share.share({ title: name, url: res.uri, dialogTitle: 'Simpan file' });
  } else {
    const url = URL.createObjectURL(new Blob([data as BlobPart], { type: mime }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export async function exportBackup(agreements: Agreement[], permits: Permit[]) {
  const payload: BackupFile = {
    app: 'monitoring-pks',
    version: 1,
    exportedAt: new Date().toISOString(),
    agreements,
    permits,
  };
  const name = `backup-monitoring-pks-${new Date().toISOString().slice(0, 10)}.json`;
  await saveTextFile(name, JSON.stringify(payload, null, 2), 'application/json');
}

export function parseBackup(text: string): BackupFile {
  const data = JSON.parse(text);
  if (!data || !Array.isArray(data.agreements) || !Array.isArray(data.permits)) {
    throw new Error('Format file cadangan tidak dikenali');
  }
  return data as BackupFile;
}
