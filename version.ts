declare const __APP_VERSION__: string;
declare const __BUILD_NUMBER__: string;
declare const __BUILD_DATE__: string;

// Diisi otomatis saat build dari package.json dan nomor run GitHub Actions
export const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';
export const BUILD_NUMBER = typeof __BUILD_NUMBER__ !== 'undefined' ? __BUILD_NUMBER__ : 'lokal';
export const BUILD_DATE = typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : '';

export const VERSION_LABEL = `v${APP_VERSION} (build ${BUILD_NUMBER})`;

export interface ChangelogEntry { version: string; date: string; changes: string[] }

// Tambahkan entri baru di PALING ATAS setiap kali ada update (dan naikkan "version" di package.json)
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '1.5.0', date: '11 Des 2026',
    changes: [
      'Nomor versi dan build tampil di aplikasi (bagian bawah halaman).',
      'Muncul pemberitahuan "Apa yang baru" setelah aplikasi diperbarui.',
      'File APK dan installer Windows kini memuat nomor versi dan build di namanya.',
    ],
  },
  {
    version: '1.4.0', date: '11 Des 2026',
    changes: ['Ekspor dan Impor Excel (.xlsx), termasuk membaca langsung file monitoring asli.'],
  },
  {
    version: '1.3.1', date: '10 Des 2026',
    changes: ['No. Agenda, No. Perjanjian, dan Nomor Izin wajib diisi; yang kosong ditandai "belum diisi".', 'Kolom Nomor Izin tampil di tabel Perijinan.'],
  },
  {
    version: '1.3.0', date: '10 Des 2026',
    changes: ['Kategori (Faskes/Operasional/Institusi Pendidikan) dan Keterangan.', 'Batas status "Akan Habis" mengikuti Excel (90/60 hari).'],
  },
  {
    version: '1.2.0', date: '9 Des 2026',
    changes: ['Ekspor dan Impor CSV, dan Template CSV.'],
  },
  {
    version: '1.1.0', date: '9 Des 2026',
    changes: ['Kolom pencarian dan Urutkan berdasarkan.', 'Pilih Durasi Cepat pada form Perijinan.'],
  },
  {
    version: '1.0.0', date: '8 Des 2026',
    changes: ['Versi awal: aplikasi Android dan Windows, data tersimpan di perangkat, Cadangkan/Pulihkan Data.'],
  },
];
