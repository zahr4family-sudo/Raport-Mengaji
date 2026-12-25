# Rapor Program Sekolah Mengaji

Aplikasi web (HTML satu file + API promo kecil) untuk mengubah rekap **Penilaian Hasil Mengaji** (.docx) menjadi **rapor per siswa** berformat Rapor Program Sekolah Mengaji Kab. Bandung. Dibuat untuk **Cloudflare Pages**.

## Fitur
- Unggah rekap `.docx`: identitas sekolah, jenjang, guru, hari/jam, tempat, frekuensi, kelas, semester, daftar siswa, NIS/NISN, nilai, karakter, target dan capaian hafalan, serta deskripsi terbaca otomatis. File rekap lama (8 kolom) tetap didukung.
- Tombol **Unduh template .docx** (template rekap kosong sesuai format pembaca file).
- Jumlah, nilai, nilai rapor, dan predikat SB/B/C/PB dihitung otomatis; predikat per aspek bisa diubah dengan kotak centang.
- Tanda tangan guru ngaji, kepala sekolah, dan orang tua/wali (gambar langsung atau unggah gambar).
- Cetak semua siswa atau satu siswa, simpan sebagai PDF lewat dialog cetak.
- Slot promo/iklan yang diatur dari panel admin (`/admin.html`).
- Data siswa hanya tersimpan di peramban pengguna.

## Struktur
```
public/index.html     aplikasi
public/admin.html     panel admin promo (alamat: /admin.html)
public/_worker.js     API promo (Cloudflare Pages advanced mode)
public/_routes.json   hanya /api/* yang diproses _worker.js
public/promo.json     cadangan promo statis
public/_headers       header keamanan
public/template/      salinan template rekap .docx
```

## Deploy ke Cloudflare Pages lewat GitHub
1. Push semua isi folder ini ke repositori GitHub (cabang `main`).
2. Cloudflare Dashboard, Workers & Pages, Create, tab **Pages**, **Connect to Git**, pilih repositori.
3. Pengaturan build: Framework preset **None**, Build command **kosong**, Build output directory **`public`**.
4. Klik **Save and Deploy**. Setiap `git push` ke `main` men-deploy ulang otomatis.

## Panel admin promo
Panel di `https://<alamat-situs>/admin.html` mengatur dua slot promo (atas dan bawah halaman). Tiap promo berisi judul, deskripsi, teks tombol, link produk, gambar (opsional), posisi, dan tanggal tayang. Iklan berlabel "Iklan", bisa ditutup pengunjung, dan tidak muncul di lembar rapor yang dicetak.

### Persiapan satu kali
Buka proyek Pages, **Settings**, lalu:
1. **KV namespace.** Buat dulu di menu Storage & databases, KV, Create namespace (nama bebas, misalnya `PROMO`).
2. **Bindings, Add, KV namespace.** Isi **Variable name = `PROMO`** (huruf besar, harus persis), lalu pilih namespace yang tadi dibuat pada kolom KV namespace. Di tabel Bindings, kolom *Name* harus `PROMO` dan kolom *Value* berisi nama namespace.
3. **Variables and Secrets, Add.** Nama `ADMIN_PASSWORD`, tipe **Secret**, isi kata sandi kuat (minimal 16 karakter).
4. Atur untuk lingkungan **Production** (dan Preview bila ingin menguji), lalu **deploy ulang** (Deployments, Retry deployment, atau push commit baru). Binding baru baru aktif pada deployment berikutnya.
5. Buka `/admin.html`, masuk, tambah promo, klik **Simpan ke server**. Perubahan tampil ke pengunjung dalam sekitar satu menit.

### Tanpa backend
Jika tidak memakai KV, atur promo dengan mengedit `public/promo.json` (panel admin punya tombol Unduh dan Muat promo.json) lalu commit ke GitHub.

### Keamanan dan privasi
- Gunakan kata sandi panjang. Untuk perlindungan tambahan, aktifkan Cloudflare Access pada `/admin.html` dan `/api/login`, atau tambahkan aturan rate limiting.
- Hanya link http/https yang diterima, dan semua teks di-escape sebelum ditampilkan.
- Permintaan promo tidak membawa data siswa. Gambar iklan dimuat dari alamat luar, sebaiknya host di situs Anda sendiri.
- Opsi UTM menambahkan `utm_source=rapor-mengaji` ke link agar klik terlihat di analitik tujuan Anda.

## Uji lokal
```bash
npm install
npm run dev
```
