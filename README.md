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

## Penyimpanan data
- Data kerjasama & perijinan disimpan permanen di HP (Capacitor Preferences).
- Menu bawah halaman: **Cadangkan Data** (simpan file .json, kirim ke WhatsApp/Drive) dan **Pulihkan Data**.
- Menghapus aplikasi (uninstall) atau "Hapus data" di pengaturan HP akan menghapus data. Cadangkan dulu.

## Analisa AI (opsional)
Perlu internet dan API key. Salin `.env.example` menjadi `.env.local`, isi `VITE_GEMINI_API_KEY`, lalu build.
Tanpa ini, fitur lain tetap berjalan normal.
