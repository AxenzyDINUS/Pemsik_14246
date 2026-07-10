# Panduan Deploy — Pemsik Tugas 14

Aplikasi ini terdiri dari **2 bagian** yang keduanya harus di-deploy:
1. **Backend** = json-server (menyediakan data /mahasiswa, /dosen, dst)
2. **Frontend** = React (Vite)

Rekomendasi: **Backend di Render** (gratis) + **Frontend di Vercel** (gratis).

---

## Langkah 0 — Push project ke GitHub
1. Buat repo baru di GitHub (mis. `pemsik-tugas14`).
2. Dari folder project:
   ```bash
   git init
   git add .
   git commit -m "tugas 14 deploy"
   git branch -M main
   git remote add origin https://github.com/USERNAME/pemsik-tugas14.git
   git push -u origin main
   ```
   (`node_modules`, `dist`, dan `db.json` sudah di-ignore lewat .gitignore — aman.)

---

## Langkah 1 — Deploy BACKEND (json-server) ke Render
1. Buka https://render.com → login (bisa pakai akun GitHub).
2. **New +** → **Web Service** → pilih repo `pemsik-tugas14`.
3. Isi konfigurasi:
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
     (script ini menjalankan: `node merge-json.cjs && json-server --watch db.json --host 0.0.0.0 --port $PORT`)
   - **Instance Type**: Free
4. Klik **Create Web Service**, tunggu sampai status **Live**.
5. Catat URL-nya, contoh: `https://pemsik-backend.onrender.com`
6. **Tes**: buka `https://pemsik-backend.onrender.com/mahasiswa` di browser — harus muncul data JSON.

> Catatan Render Free: server "tidur" jika tidak dipakai; request pertama bisa lambat
> (~30 detik). Data di db.json ter-reset saat service restart/redeploy (wajar untuk demo).

---

## Langkah 2 — Deploy FRONTEND (React/Vite) ke Vercel
1. Buka https://vercel.com → login (pakai akun GitHub).
2. **Add New** → **Project** → **Import** repo `pemsik-tugas14`.
3. Vercel otomatis mendeteksi **Vite** (Build: `npm run build`, Output: `dist`).
4. Buka **Environment Variables**, tambahkan:
   - **Key**: `VITE_API_URL`
   - **Value**: URL backend dari Render, mis. `https://pemsik-backend.onrender.com`
5. Klik **Deploy**, tunggu selesai.
6. Buka URL hasil deploy (mis. `https://pemsik-tugas14.vercel.app`).

> File `vercel.json` sudah disiapkan agar routing React (mis. /admin/mahasiswa)
> tidak error 404 saat di-refresh.

---

## Langkah 3 — Tes aplikasi online
1. Buka URL Vercel.
2. Login: **admin@mail.com** / **123456**.
3. Coba buka menu Mahasiswa, Dashboard, Rencana Studi — data harus tampil dari backend Render.

Jika data tidak muncul:
- Pastikan `VITE_API_URL` di Vercel benar (URL Render, tanpa garis miring di akhir).
- Setelah mengubah env var, lakukan **Redeploy** di Vercel (env di-embed saat build).
- Pastikan backend Render statusnya **Live** (buka URL /mahasiswa langsung).

---

## Alternatif backend (paling cepat, tanpa Render): my-json-server
Jika hanya butuh menampilkan data (GET) dan tidak butuh perubahan tersimpan:
- Pastikan `db.json` (hasil merge) ada di root repo GitHub yang public.
- URL backend jadi: `https://my-json-server.typicode.com/USERNAME/REPO`
- Set `VITE_API_URL` ke URL tersebut di Vercel.
> Kekurangan: POST/PUT/DELETE membalas sukses tapi TIDAK benar-benar tersimpan,
> dan header X-Total-Count untuk pagination tidak tersedia. Untuk fitur penuh, pakai Render.

---

## Yang perlu di-screenshot untuk laporan (PDF)
1. Konfigurasi **Render** (Build/Start Command) + status Live + URL backend.
2. Hasil `https://<backend>/mahasiswa` menampilkan JSON.
3. Konfigurasi **Vercel** (Environment Variable `VITE_API_URL`).
4. **Aplikasi online berjalan** (halaman Login + salah satu halaman data, mis. Mahasiswa/Dashboard).
