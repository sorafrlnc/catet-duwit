# Catet Duwit — Personal Finance Tracker

Aplikasi pencatatan keuangan pribadi sederhana berbasis HTML, CSS, dan JavaScript. Bisa dijalankan langsung di browser dan dipublikasikan gratis melalui GitHub Pages.

## Fitur

- Dashboard pemasukan, pengeluaran, saldo bersih, dan sisa utang.
- Catatan transaksi harian dengan kategori dan tanggal.
- Daftar utang/kredit dengan total pinjaman, pembayaran, target bulanan, dan jatuh tempo.
- Progres pelunasan utang.
- Pencatatan pembayaran target yang otomatis mengurangi sisa utang dan menambah transaksi pengeluaran.
- Ekspor data ke file JSON untuk backup.
- Penyimpanan lokal menggunakan `localStorage`.

## Menjalankan di komputer

1. Unduh atau clone repository ini.
2. Buka file `index.html` di browser.
3. Mulai masukkan transaksi dan data utang.

Tidak memerlukan instalasi, server, atau API key.

## Publikasikan dengan GitHub Pages

1. Buat repository baru di GitHub, misalnya `catet-duwit`.
2. Upload `index.html`, `style.css`, `app.js`, dan `README.md` ke root repository.
3. Buka **Settings → Pages**.
4. Pada bagian **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
6. Tunggu proses deployment. GitHub akan menampilkan alamat website di bagian Pages.

## Catatan penyimpanan dan privasi

- Data disimpan di browser/perangkat yang digunakan, bukan di akun GitHub atau server online.
- Data tidak otomatis tersinkronisasi antarperangkat atau browser.
- Menghapus data browser dapat menghapus catatan aplikasi. Gunakan tombol **Ekspor data JSON** secara berkala untuk membuat backup.
- Jangan masukkan nomor kartu, PIN, password, atau informasi rahasia lainnya.

## Struktur proyek

```text
catetduwit/
├── index.html
├── style.css
├── app.js
└── README.md
```
