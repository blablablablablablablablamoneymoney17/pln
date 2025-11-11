# e-Meter Ganti (Tanpa Database)

Aplikasi front-end statis yang mengirim data ke Google Apps Script (GAS) untuk menyimpan foto ke Google Drive dan menambahkan baris ke Google Sheets.

## Cara Menjalankan

1. Buka di browser: http://localhost/PLN/
2. Siapkan Google Drive Folder untuk upload foto.
3. Deploy Google Apps Script (lihat bagian di bawah) dan ambil URL Web App.
4. Edit `index.html` dan ganti nilai `GAS_WEB_APP_URL` dengan URL Web App GAS Anda.

## Struktur

- index.html — UI/UX mobile-first + logika submit dan dashboard minimal.
- README.md — panduan ini.
- apps_script_Code.gs — kode GAS yang perlu Anda copy ke Apps Script.

## Google Apps Script

1. Buka https://script.google.com
2. Buat project baru, buat file `Code.gs`, salin isi dari `apps_script_Code.gs` (repo lokal ini).
3. Set variabel berikut di Code.gs:
   - `SHEET_ID = '1wfWhHmXxvoGL5MRq3eSwr5FMHynl3o_Z'`
   - `SHEET_NAME = 'Data'` (atau nama tab yang sesuai dengan header Anda)
   - `DRIVE_FOLDER_ID = 'ID_FOLDER_DRIVE_UPLOADS'`
   - `OPTIONAL_SECRET = 'SET_A_SECRET_OPTIONAL'` dan samakan di index.html
4. Deploy > New deployment > Web App
   - Execute as: Me
   - Who has access: Anyone with the link
5. Salin URL Web App ke `GAS_WEB_APP_URL` di `index.html`.

## Header Sheet Wajib (baris 1)

- Tanggal
- IDPEL
- Nama
- Alamat
- TARIF
- DAYA
- Nomor Baru
- Stan Cabut
- Petugas
- Foto SEBELUM
- Foto SESUDAH
- Foto BA
- LATITUDE
- LONGITUDE

Pastikan urutan dan ejaan sama untuk memudahkan mapping.

## Catatan

- Ukuran foto dikompresi di sisi klien (max ~1600px, jpeg quality 0.8).
- Pastikan izin Web App di GAS mengizinkan CORS default dan akses publik link.
- Bila ingin membatasi akses, gunakan `secret` dan validasi Origin di GAS.
