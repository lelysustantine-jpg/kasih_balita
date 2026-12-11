# KASIH BALITA · Pantau Tumbuh

Aplikasi web pemantauan pertumbuhan balita untuk **Pilot Project KASIH BALITA**.

**Program Studi PPDS KKLP FK UPH · Wilayah Kerja UPTD Puskesmas Sepinggan, Balikpapan**
Dikembangkan oleh **dr. Lely Sustantine Totalia**.

KASIH = **K**ader Asuh · **A**khir Pekan Ceria · **S**atu Data · **I**nklusi Pengasuh · **H**itung & Pantau.

## Fitur

- **Periksa**
  - Data anak lengkap dengan NIK, kelurahan, dan RT.
  - Menghitung usia, status N/T/O/B berdasarkan KBM Buku KIA, dan z-score BB/U, PB-TB/U, BB/PB, IMT/U, serta LK/U (standar WHO 2006; kategori PMK No. 2 Tahun 2020).
  - Menampilkan peringatan rujuk dan grafik pertumbuhan.
  - Menyusun pesan WhatsApp untuk orang tua.
- **Riwayat & Kartu Timbang Rutin**: stempel per bulan, dan penanda anak yang berhak ikut undian Bazar Balita Sehat.
- **Rekap D/S**
  - Rekap SKDN per bulan, per Posyandu, dan per kelurahan (Sepinggan, Sepinggan Baru, Sepinggan Raya).
  - Daftar balita yang perlu tindak lanjut dalam 7 hari, dan daftar balita yang belum ditimbang.
  - Salin CSV, serta cadangan dan pemulihan data (JSON).
- **Google Sheet**: setiap kunjungan dan rekap bulanan dapat dikirim ke Google Sheet Puskesmas melalui Google Apps Script (`KASIH_BALITA_GoogleSheet.gs`).

## Menerbitkan di GitHub Pages

1. Buat repositori baru di GitHub, misalnya `kasih-balita-pantau-tumbuh` (Public).
2. Unggah semua berkas di folder ini (`index.html`, `KASIH_BALITA_GoogleSheet.gs`, `README.md`, `.nojekyll`) melalui **Add file → Upload files**, lalu **Commit**.
3. Buka **Settings → Pages**. Pada **Source**, pilih *Deploy from a branch*. Pilih branch `main` dan folder `/ (root)`, lalu **Save**.
4. Setelah 1–2 menit, aplikasi tersedia di `https://<nama-akun>.github.io/kasih-balita-pantau-tumbuh/`.

## Menghubungkan Google Sheet (sekali saja, oleh pengelola program)

Kader **tidak perlu mengatur apa pun**. Pengelola cukup menyiapkan satu Google Sheet dan menempel URL-nya sekali di `index.html`, sama seperti portal Kesehatan Jiwa.

1. Dengan akun Google Puskesmas, buat Google Sheet baru, misalnya "Rekap KASIH BALITA 2027". Jangan dibagikan publik.
2. **Ekstensi → Apps Script**, hapus isi editor, tempel seluruh isi `KASIH_BALITA_GoogleSheet.gs`. Ganti `KODE_AKSES` dengan kode rahasia (hanya untuk sinkron ke HP lain), lalu Simpan.
3. Pilih fungsi **siapkanSheet** di menu atas editor → **Jalankan** → izinkan akses. Lembar *Kunjungan*, *Rekap Bulanan*, *Ringkasan*, *Per Kelurahan*, dan *Perlu Rujuk* akan dibuat.
4. **Terapkan → Deployment baru → Aplikasi web**: Jalankan sebagai *Saya*, Akses *Siapa saja* → **Terapkan** → salin URL berakhiran `/exec`.
5. Di GitHub, buka `index.html` → ikon pensil, cari
   `const GS_URL = "TEMPEL_URL_WEB_APP_DI_SINI";`
   ganti dengan URL dari langkah 4, lalu **Commit changes**.

Setelah 1–2 menit, setiap **Simpan kunjungan** di HP mana pun langsung masuk ke lembar *Kunjungan* (termasuk NIK anak, kelurahan, dan RT). Bila sinyal hilang, data masuk antrean dan dikirim ulang otomatis.

**Sinkron antar HP/akun (opsional):** isi *Kode akses sinkron* (sama dengan `KODE_AKSES`) di **Rekap D/S → Pengaturan**, lalu tekan **Riwayat → Sinkronkan dari Google Sheet**. Mengirim data tidak memerlukan kode; membaca data memerlukan kode, sehingga NIK dan nama anak tidak bisa ditarik oleh orang lain yang hanya tahu alamat aplikasi.

Bila data yang sama dikirim ulang, baris lama diperbarui, bukan digandakan. Bila kode Apps Script diubah, buat **Terapkan → Kelola deployment → Edit → Versi baru** agar URL tetap sama.

## Catatan

- Data di aplikasi tersimpan di peramban perangkat masing-masing. Buat cadangan secara berkala.
- Google Sheet berisi NIK dan nama anak: batasi akses hanya untuk petugas, dan jangan bagikan kode akses sinkron ke luar tim.
- Aplikasi ini adalah alat bantu. Keputusan klinis tetap di tangan tenaga kesehatan.
- Untuk bayi prematur atau BBLR, gunakan usia koreksi dan Buku KIA Bayi Kecil.

## Sumber

- WHO Child Growth Standards 2006. Tabel LMS diambil dari paket pygrowup (UNICEF, lisensi BSD).
- Permenkes RI No. 2 Tahun 2020 tentang Standar Antropometri Anak.
- Buku KIA Kemenkes 2023.
