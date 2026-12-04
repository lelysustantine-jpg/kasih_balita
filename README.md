# KASIH BALITA · Pantau Tumbuh

Aplikasi web pemantauan pertumbuhan balita untuk **Pilot Project KASIH BALITA**.

**Program Studi PPDS KKLP FK UPH · Wilayah Kerja UPTD Puskesmas Sepinggan, Balikpapan**
Dikembangkan oleh **dr. Lely Sustantine Totalia**.

KASIH = **K**ader Asuh · **A**khir Pekan Ceria · **S**atu Data · **I**nklusi Pengasuh · **H**itung & Pantau.

## Fitur

- **Periksa**
  - Menghitung usia, status N/T/O/B berdasarkan KBM Buku KIA, dan z-score BB/U, PB-TB/U, BB/PB, IMT/U, serta LK/U (standar WHO 2006; kategori PMK No. 2 Tahun 2020).
  - Menampilkan peringatan rujuk dan grafik pertumbuhan.
  - Menyusun pesan WhatsApp untuk orang tua.
- **Riwayat & Kartu Timbang Rutin**: stempel per bulan, dan penanda anak yang berhak ikut undian Bazar Balita Sehat.
- **Rekap D/S**
  - Rekap SKDN per bulan dan per Posyandu.
  - Daftar balita yang perlu tindak lanjut dalam 7 hari, dan daftar balita yang belum ditimbang.
  - Salin CSV, serta cadangan dan pemulihan data (JSON).
- **Google Sheet**: setiap kunjungan dan rekap bulanan dapat dikirim ke Google Sheet Puskesmas melalui Google Apps Script (`KASIH_BALITA_GoogleSheet.gs`).

## Menerbitkan di GitHub Pages

1. Buat repositori baru di GitHub, misalnya `kasih-balita-pantau-tumbuh` (Public).
2. Unggah semua berkas di folder ini (`index.html`, `KASIH_BALITA_GoogleSheet.gs`, `README.md`, `.nojekyll`) melalui **Add file → Upload files**, lalu **Commit**.
3. Buka **Settings → Pages**. Pada **Source**, pilih *Deploy from a branch*. Pilih branch `main` dan folder `/ (root)`, lalu **Save**.
4. Setelah 1–2 menit, aplikasi tersedia di `https://<nama-akun>.github.io/kasih-balita-pantau-tumbuh/`.

## Menghubungkan Google Sheet

1. Buat Google Sheet baru, misalnya "Rekap KASIH BALITA 2027".
2. Buka **Ekstensi → Apps Script**. Tempel isi `KASIH_BALITA_GoogleSheet.gs`, lalu Simpan.
3. Buka **Terapkan → Deployment baru → Aplikasi web**, dengan pengaturan:
   - Jalankan sebagai: *Saya*
   - Akses: *Siapa saja*
4. Izinkan akses, lalu salin URL yang berakhiran `/exec`.
5. Di aplikasi, buka menu **Rekap D/S → Google Sheet rekap**. Tempel URL tersebut, isi nama pengirim, lalu simpan.

Lembar *Kunjungan*, *Rekap Bulanan*, *Ringkasan* (D/S per bulan dan per Posyandu), dan *Perlu Rujuk* dibuat otomatis pada kiriman pertama. Bila data yang sama dikirim ulang, baris lama diperbarui, bukan digandakan.

## Catatan

- Data di aplikasi tersimpan di peramban perangkat masing-masing. Buat cadangan secara berkala.
- Gunakan inisial nama anak, dan batasi akses Google Sheet hanya untuk petugas.
- Aplikasi ini adalah alat bantu. Keputusan klinis tetap di tangan tenaga kesehatan.
- Untuk bayi prematur atau BBLR, gunakan usia koreksi dan Buku KIA Bayi Kecil.

## Sumber

- WHO Child Growth Standards 2006. Tabel LMS diambil dari paket pygrowup (UNICEF, lisensi BSD).
- Permenkes RI No. 2 Tahun 2020 tentang Standar Antropometri Anak.
- Buku KIA Kemenkes 2023.
