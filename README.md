# Clinik Care

Aplikasi CRUD data pasien klinik berbasis Supabase.

## Cara pakai

1. Buat project di Supabase.
2. Buka Supabase SQL Editor, lalu jalankan isi file `supabase-schema.sql`.
3. Buka `index.html` di browser.
4. Masukkan `Project URL` dan `anon key` dari Supabase pada panel konfigurasi.
5. Gunakan tombol tambah, edit, hapus, pencarian, dan filter status.

## Deploy ke Vercel

1. Upload folder project ini ke GitHub.
2. Buka Vercel, pilih `Add New Project`.
3. Import repository GitHub tersebut.
4. Framework preset pilih `Other`.
5. Build command kosongkan.
6. Output directory kosongkan atau isi `.`.
7. Deploy.

Setelah website online, buka halaman Clinik Care lalu isi `Project URL` dan `anon key` Supabase seperti saat lokal.

## Database

Tabel yang digunakan: `clinic_patients`.

Kolom utama:

- `name`
- `phone`
- `service`
- `doctor`
- `appointment_date`
- `status`
- `complaint`

Catatan: policy RLS di file SQL membuka akses CRUD untuk role `anon`, sesuai kebutuhan demo. Untuk produksi, sebaiknya tambahkan autentikasi dan batasi policy berdasarkan user.
