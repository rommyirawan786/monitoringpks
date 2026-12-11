# Monitoring PKS RS PKU Muhammadiyah Gombong (Android)

Aplikasi Android (Capacitor + React). Data tersimpan di penyimpanan HP dan bisa dipakai tanpa internet.

## Cara 1 - Tanpa Android Studio (paling mudah): build lewat GitHub
1. Buat repository baru di GitHub, lalu upload seluruh isi folder ini (termasuk folder `.github` dan `keystore`).
2. Buka tab **Actions** > **Build APK** > **Run workflow**.
3. Tunggu sekitar 5-8 menit, buka hasil run, unduh artifact **monitoring-pks-apk** (zip berisi `app-debug.apk`).
4. Kirim APK ke HP, buka, izinkan "Instal dari sumber tidak dikenal", lalu instal.

Update aplikasi: jalankan workflow lagi dan instal APK baru **di atas** yang lama. Data tidak hilang karena keystore tetap dipakai.

## Cara 2 - Android Studio (di komputer)
Butuh Node.js 22, JDK 21, Android Studio.
```
npm install
npm run build
npx cap add android
npm run android:icons     # opsional: ikon aplikasi
npx cap sync android
npx cap open android      # Build > Build APK(s)
```

## Ekspor / Impor Excel (.xlsx)
Bar **Excel (semua data)** di bawah halaman:
- **Ekspor Excel**: satu file berisi sheet *Kerjasama* dan *Perijinan*. Kolom Status dan Sisa Hari berupa rumus, jadi tetap menyala bila dibuka di Excel.
- **Impor Excel**: membaca file hasil ekspor aplikasi **maupun file monitoring asli** (sheet PKS Faskes / Operasional / Institusi Pendidikan / Perijinan Sarpras dikenali dari nama sheet, judul kolom dicari otomatis). Sheet Asuransi dan SIP/STR dilewati. Pilih sheet mana yang diimpor, lalu *Tambahkan* atau *Ganti*.

## Ekspor / Impor CSV
Di bagian bawah halaman, bar **CSV Kerjasama / CSV Perijinan** (mengikuti tab yang aktif):
- **Ekspor CSV**: seluruh data tab itu, format titik koma + UTF-8, langsung terbuka benar di Excel.
- **Impor CSV**: pilih file, lalu pilih *Tambahkan* (data yang sama dilewati) atau *Ganti semua*.
- **Template CSV**: contoh file dengan judul kolom yang benar.
Format tanggal yang dikenali: `2024-01-31`, `31/01/2024`, `31-01-2024`, `31 Januari 2024`. Kolom Status diabaikan saat impor (dihitung otomatis).

## Pemadanan dengan Excel monitoring
- Tab Kerjasama punya **Kategori** (Faskes / Operasional / Institusi Pendidikan) dan **Keterangan**; tab Perijinan punya **Keterangan**.
- No. Agenda, No. Perjanjian, dan Nomor Izin **wajib** saat tambah/edit data. Data hasil impor dari Excel yang belum punya nomor ditandai "belum diisi" (kuning) dan wajib dilengkapi saat diedit.
- Batas status "Akan Habis" mengikuti rumus Excel: PKS Faskes & Operasional 90 hari, PKS Institusi Pendidikan & Perijinan 60 hari.
- Impor data awal: tab Kerjasama > Impor CSV > `kerjasama-siap-impor.csv`; tab Perijinan > Impor CSV > `perijinan-siap-impor.csv`.

## Penyimpanan data
- Data kerjasama & perijinan disimpan permanen di HP (Capacitor Preferences).
- Menu bawah halaman: **Cadangkan Data** (simpan file .json, kirim ke WhatsApp/Drive) dan **Pulihkan Data**.
- Menghapus aplikasi (uninstall) atau "Hapus data" di pengaturan HP akan menghapus data. Cadangkan dulu.

## Analisa AI (opsional)
Perlu internet dan API key. Salin `.env.example` menjadi `.env.local`, isi `VITE_GEMINI_API_KEY`, lalu build.
Tanpa ini, fitur lain tetap berjalan normal.

## Aplikasi Windows (.exe)
Dibangun dengan Electron. Tersedia dua jenis file:
- `Monitoring-PKS-Setup-1.5.0.exe` : installer (membuat shortcut di Desktop).
- `Monitoring-PKS-Portable-1.5.0.exe` : langsung jalan tanpa instalasi (bisa dari flashdisk).

Lewat GitHub: tab **Actions > Build Windows > Run workflow**, lalu unduh artifact **monitoring-pks-windows**.

Di komputer Windows sendiri (Node.js 22): `npm install` lalu `npm run electron:build`. Hasilnya di folder `release/`.

Data tersimpan di komputer (folder `%APPDATA%\Monitoring PKS`). Pakai **Cadangkan Data** secara berkala.
Data di aplikasi Windows dan Android terpisah; pindahkan lewat Cadangkan Data > Pulihkan Data.

## Nomor versi & build
- Versi tampil di header, di bawah halaman, dan di judul jendela Windows. Klik **Riwayat perubahan** untuk melihat daftar update.
- Setelah aplikasi diperbarui, muncul jendela "Aplikasi diperbarui" satu kali.
- **Setiap update:** naikkan `version` di `package.json` dan tambah entri di paling atas `version.ts`.
- Nomor **build** naik otomatis di setiap build GitHub Actions. APK dan installer Windows diberi nama
  `Monitoring-PKS-<versi>-build<nomor>.apk/.exe`. Di Android, `versionName` = versi dan `versionCode` = nomor build,
  sehingga terlihat di Pengaturan > Aplikasi > Monitoring PKS.
