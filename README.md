# Rapor Program Sekolah Mengaji

Aplikasi web statis (satu file HTML, tanpa build) untuk mengubah rekap
**Penilaian Hasil Mengaji** (.docx) menjadi **rapor per siswa** dengan format
Rapor Program Sekolah Mengaji Kab. Bandung.

## Fitur
- Tombol **Unduh template .docx**: template rekap kosong yang sudah sesuai format pembaca file.
- Unggah rekap `.docx`: identitas sekolah, jenjang, guru, hari/jam, tempat, frekuensi, kelas, semester, daftar siswa, NIS/NISN, nilai, karakter, target dan capaian hafalan, serta deskripsi (jika sudah terisi) terbaca otomatis. File rekap lama (8 kolom) tetap didukung.
- Input nilai Bacaan, Menulis, Hafalan; Jumlah, Nilai, dan Nilai Rapor dihitung otomatis.
- Predikat SB/B/C/PB otomatis dari nilai (>=90 SB, >=80 B, >=70 C, selainnya PB), bisa diubah per aspek.
- Rapor A-I per siswa, cetak semua siswa atau satu siswa, simpan sebagai PDF lewat dialog cetak peramban.
- Tanda tangan guru ngaji, kepala sekolah (tab Identitas sekolah) dan orang tua/wali (per siswa): gambar langsung atau unggah foto.
- Data tersimpan di peramban (localStorage), tidak dikirim ke server mana pun.

## Struktur
```
public/index.html   aplikasi
public/admin.html   panel admin promo (alamat: /admin.html)
public/promo.json   cadangan promo statis (dipakai jika backend tidak aktif)
src/worker.js       API promo (Cloudflare Worker + KV)
public/_headers     header keamanan
public/template/    salinan template rekap .docx (tombol "Unduh template .docx" memakai salinan yang tertanam di index.html)
wrangler.jsonc      konfigurasi Cloudflare
```
Library JSZip dimuat dari cdnjs, jadi pengguna perlu koneksi internet saat membuka aplikasi.

## Deploy ke Cloudflare lewat GitHub

1. Buat repositori baru di GitHub, lalu unggah semua isi folder ini:
   ```bash
   git init
   git add .
   git commit -m "Rapor sekolah mengaji"
   git branch -M main
   git remote add origin https://github.com/<akun>/rapor-sekolah-mengaji.git
   git push -u origin main
   ```
2. Buka Cloudflare Dashboard, menu **Workers & Pages**, klik **Create application**, lalu **Import a repository** (hubungkan akun GitHub).
3. Pilih repositori ini dan atur:
   - Production branch: `main`
   - Build command: *(kosongkan)*
   - Deploy command: `npx wrangler deploy`
4. Klik **Save and Deploy**. Setiap `git push` ke `main` akan men-deploy ulang otomatis.

Alternatif lewat **Pages**: pilih *Connect to Git*, framework preset *None*,
build command kosong, build output directory `public`.

## Uji lokal
```bash
npm install
npm run dev
```
Atau cukup buka `public/index.html` di peramban.

## Catatan versi jual
Aplikasi dikirim tanpa data bawaan (tanpa nama sekolah, guru, atau siswa). Pembeli mengisi data lewat template .docx atau menambah siswa manual. Semua data tersimpan hanya di peramban pembeli.

## Panel admin promo (iklan produk Anda)

Aplikasi punya dua slot promo (atas dan bawah halaman) yang diatur dari `https://<alamat-situs>/admin.html`.
Setiap promo berisi judul, deskripsi, teks tombol, link produk, gambar (opsional), posisi, dan tanggal tayang. Iklan berlabel "Iklan", bisa ditutup pengunjung, dan tidak pernah muncul di lembar rapor yang dicetak.

### Persiapan satu kali (wajib sebelum deploy)
1. **Buat KV.** Cloudflare Dashboard, menu Storage & databases, KV, Create namespace (nama bebas, misalnya `PROMO`). Salin ID-nya, lalu tempel di `wrangler.jsonc` menggantikan `GANTI_DENGAN_ID_KV`.
   Lewat terminal: `npx wrangler kv namespace create PROMO`.
2. **Buat kata sandi admin.** Setelah proyek ter-deploy: Workers & Pages, pilih proyek, Settings, Variables and Secrets, Add. Nama `ADMIN_PASSWORD`, tipe **Secret**, isi kata sandi yang kuat (minimal 16 karakter).
   Lewat terminal: `npx wrangler secret put ADMIN_PASSWORD`.
3. Push ke GitHub dan deploy seperti biasa. Buka `/admin.html`, masuk, tambah promo, klik **Simpan ke server**. Perubahan tampil ke pengunjung dalam sekitar satu menit.

### Tanpa backend
Jika tidak memakai KV, hapus bagian `main`, `run_worker_first`, dan `kv_namespaces` di `wrangler.jsonc`, lalu atur promo dengan mengedit `public/promo.json` (panel admin menyediakan tombol Unduh dan Muat promo.json) dan commit ke GitHub.

### Keamanan dan privasi
- Gunakan kata sandi panjang. Untuk perlindungan tambahan, aktifkan Cloudflare Access pada `/admin.html` dan `/api/login`, atau tambahkan aturan rate limiting.
- Hanya link http/https yang diterima; semua teks di-escape sebelum ditampilkan.
- Data siswa tetap hanya di peramban pengguna. Permintaan promo tidak membawa data siswa. Gambar iklan dimuat dari alamat luar, jadi sebaiknya host di situs Anda sendiri.
- Opsi UTM menambahkan `utm_source=rapor-mengaji` ke link agar klik terlihat di analitik tujuan Anda.
