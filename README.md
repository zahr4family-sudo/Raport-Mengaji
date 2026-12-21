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
