# 🧠 Cheat Sheet Sidang — Proyek "leafAI"

> Versi "bahasa mahasiswa": santai, gampang dicerna, dan siap dibawa ngejawab pertanyaan dosen penguji.
> Dibuat dari baca-baca langsung kode proyek, jadi 100% sesuai isi repo.

---

## 1. Ini proyek apa sih? (Elevator Pitch 30 Detik)

**Satu kalimat:** Aplikasi web (dashboard) untuk **memonitor hasil klasifikasi citra medis otak (MRI / CNS)** yang dikirim oleh model Machine Learning eksternal.

**Lebih jelasnya:**
- Ada sistem/model AI (misal Python, deep learning) yang memindai gambar MRI otak pasien dan memutuskan: itu **Glioma (gmb 1)**, **Meningioma (gmb 2)**, **Pituitary Tumor (gmb 3)**, atau **Normal (gmb 4)**, dst.
- Hasil itu dikirim ke aplikasi ini lewat API → disimpan ke **Supabase** → ditampilkan di dashboard secara real-time.
- Jadi proyek ini **bukan bikin model AI-nya**, tapi **bikin sistem yang menerima, menyimpan, dan menampilkan hasilnya** — plus ada halaman simulasi supaya demo-nya jalan tanpa nunggu model asli.

> ⚠️ Catatan penting buat sidang: "gmb 1–11" dan "gmb tri" itu **kode internal** untuk kategori klasifikasi. Di kode lama label-nya `daun jenis 0/1/2...` (jejak nama "leafAI"), terus di-map jadi `gmb N`. Di halaman predict, `gmb 1 = Glioma`, `gmb 2 = Meningioma`, `gmb 3 = Pituitary Tumor`, `gmb 4 = Normal`.

---

## 2. Tech Stack (Hafalkan!)

| Lapisan | Teknologi | Untuk apa |
|---|---|---|
| Backend | **Laravel 13** (PHP 8.4) | Logika API, validasi, render halaman |
| Frontend | **React 19** + **Inertia.js v3** | UI SPA (tanpa full reload) |
| Styling | **Tailwind CSS v4** + shadcn/ui (Radix) | Tampilan modern, dark mode |
| Database | **Supabase** (PostgreSQL + REST API) | Simpan riwayat klasifikasi |
| Auth | **Laravel Fortify** + **Passkeys** | Login/register/2FA/passkey |
| API Client | **Laravel Wayfinder** | Route backend dipakai di frontend sebagai fungsi TS |
| Build | **Vite 8** | Bundling React |
| Testing | **PHPUnit 12** + Pest plugin | Uji fitur & API |

**Mantra untuk dihafal:** *"Laravel sebagai backend + API, React (Inertia) sebagai frontend SPA, Supabase sebagai database cloud, dan Wayfinder sebagai jembatan route."*

---

## 3. Arsitektur / Alur Data (Gambar 1)

```
[Model ML / App Android]
        │  kirim hasil klasifikasi (gambar + label + confidence)
        ▼
POST /api/classifications  ──►  CnsClassificationController@store
        │                              │ validasi (filename, prediction, confidence)
        │                              ▼
        │                   SupabaseService (HTTP ke Supabase REST API)
        │                              │ insert ke tabel "histories"
        │                              ▼
        ▼
[Supabase DB]  ◄────  baca data ────  SupabaseService@getHistories
        │
        ▼
Dashboard (/) ── History (/classifications) ── Analytics (/analytics)
   (React page, data dikirim via Inertia props)
```

**Alur sederhananya:**
1. Model ML / HP Android upload hasil scan (lewat API).
2. Backend Laravel validasi data.
3. Data disimpan ke tabel `histories` di Supabase (lewat REST API, bukan Eloquent biasa).
4. Dashboard React mengambil data → ditampilkan sebagai statistik, grafik, dan tabel.

---

## 4. Peta Folder & File Penting (Hafalkan Jalurnya!)

### Backend (PHP)
| Path | Isi |
|---|---|
| `routes/web.php` | Semua route halaman + API. INI YANG PALING PENTING DIINGAT |
| `app/Http/Controllers/CnsClassificationController.php` | Controller utama: dashboard, store, history, predict, analytics |
| `app/Http/Controllers/Api/HistoryController.php` | REST API CRUD untuk data history (dipakai app Android) |
| `app/Services/SupabaseService.php` | Konektor ke Supabase (get/insert/update/delete history) |
| `app/Http/Resources/HistoryResource.php` | Formatter respons API (JSON rapi) |
| `app/Models/History.php` & `CnsClassification.php` | Model Eloquent (meski data aslinya dari Supabase) |
| `config/services.php` | Konfigurasi Supabase (`supabase.url`, `supabase.key`) |

### Frontend (React + Inertia)
| Path | Isi |
|---|---|
| `resources/js/pages/dashboard.tsx` | Halaman dashboard (statistik + grafik + tabel) |
| `resources/js/pages/classifications/history.tsx` | Riwayat klasifikasi (search, filter, pagination) |
| `resources/js/pages/classifications/predict.tsx` | **Halaman simulasi prediksi** (unggah gambar → hasil) |
| `resources/js/pages/classifications/analytics.tsx` | Analitik model (confusion matrix, precision/recall/F1) |
| `resources/js/pages/auth/*` | Halaman login, register, lupa password, 2FA |
| `resources/js/pages/settings/*` | Profil, keamanan, tema (appearance) |
| `resources/js/lib/utils.ts` | Konstanta kategori `GMB_CATEGORIES` + warna |
| `resources/js/routes/*` | File route hasil generate Wayfinder |

### Database (Migrations)
| Tabel | Isi |
|---|---|
| `histories` | `user_id`, `label`, `confidence`, `image_path` — **sumber data utama** |
| `cns_classifications` | `filename`, `prediction`, `confidence` (mirror lokal, jarang dipakai) |
| `users`, `cache`, `jobs`, `passkeys` | Standar Laravel + auth |

---

## 5. Halaman-Halaman (Siap Demo!)

| Route | Halaman | Fitur | File |
|---|---|---|---|
| `/` & `/dashboard` | Dashboard | 3 kartu statistik, bar chart distribusi, line chart tren confidence, tabel riwayat | `dashboard.tsx` |
| `/classifications` | Riwayat | Search nama file, filter prediksi, filter confidence, sort, pagination (12/halaman), hapus | `history.tsx` |
| `/predict` | Klasifikasi Mandiri | Drag-drop gambar MRI, pilih preset sampel, animasi "analisis", simpan hasil | `predict.tsx` |
| `/analytics` | Analitik | Akurasi, precision/recall/F1 per kelas, confusion matrix, timeline 7 hari — **semua dihitung dari data riwayat real** (confidence ≥ 90% dianggap benar, bisa diubah via `?confidence_threshold=`) | `analytics.tsx` |
| `/login` dll | Auth | Login/register/forgot-password/2FA/passkey | `auth/*` |
| `/settings/*` | Pengaturan | Profil, keamanan, tema | `settings/*` |

---

## 6. API Endpoint (Siap Jawab "Endpoint apa aja?")

Dari `routes/web.php`:

| Method | URL | Fungsi | Controller@method |
|---|---|---|---|
| GET | `/` | Dashboard | `CnsClassificationController@index` |
| GET | `/dashboard` | Dashboard (sama) | `index` |
| GET | `/classifications` | Riwayat | `history` |
| DELETE | `/classifications/{id}` | Hapus data | `destroy` |
| GET | `/predict` | Halaman simulasi | `predictPage` |
| POST | `/predict` | Simpan hasil simulasi | `predictStore` |
| GET | `/analytics` | Analitik | `analytics` |
| **POST** | **`/api/classifications`** | **Terima hasil dari model ML** | `store` |
| GET/POST/PUT/DELETE | `/api/histories` | REST API CRUD history (untuk Android) | `Api\HistoryController` |

---

## 7. Istilah Kunci (Glossary — bikin penguji makin yakin)

| Istilah | Arti simpel |
|---|---|
| **CNS** | *Central Nervous System* (sistem saraf pusat = otak + sumsum tulang belakang) |
| **Confidence** | Tingkat keyakinan model terhadap prediksinya (0–100%) |
| **GMB** | Kode internal kategori (`gmb 1`–`gmb 11`, `gmb tri`); di UI = jenis tumor |
| **Supabase** | Backend-as-a-Service: database PostgreSQL + REST API + storage gambar |
| **Inertia.js** | Framework jembatan: controller Laravel render komponen React tanpa API JSON murni |
| **Wayfinder** | Tools Laravel yang generate fungsi TS dari route PHP → frontend panggil route pakai fungsi |
| **Fortify** | Paket auth Laravel (login, 2FA, passkey) |
| **Passkey** | Login tanpa password pakai biometrik/WebAuthn |
| **Eloquent Resource** | Cara Laravel membungkus data biar respons API rapi (`HistoryResource`) |
| **Confusion Matrix** | Tabel yang membandingkan prediksi vs kenyataan per kelas |
| **Precision/Recall/F1** | Metrik kualitas model: precision = prediksi benar dari semua yang diprediksi; recall = yang terdeteksi benar dari semua yang seharusnya; F1 = rata-rata harmoni keduanya |

---

## 8. Kemungkinan Pertanyaan Sidang + Jawaban

**Q: Kenapa pakai Supabase, bukan MySQL/SQLite biasa?**
> A: Karena hasil klasifikasi datang dari sistem eksternal (model ML / app Android) yang tersebar, Supabase jadi "single source of truth" di cloud. App diakses pakai REST API, jadi siapa pun (Python, Android, web) bisa kirim data tanpa perlu akses DB langsung. Plus, gambar hasil scan juga bisa disimpan di Supabase Storage.

**Q: Bedanya proyek ini dengan model AI-nya?**
> A: Proyek ini fokus di sisi **monitoring/backend**: menerima hasil dari model, validasi, simpan, tampilkan, dan analisis. Model AI-nya eksternal — aplikasi ini menyediakan endpoint `POST /api/classifications` untuk model mengirim hasilnya.

**Q: Kenapa pakai Inertia + React, bukan Blade atau API + SPA terpisah?**
> A: Inertia memberi pengalaman SPA (navigasi cepat tanpa reload) tapi tetap pakai routing & controller Laravel, jadi tidak perlu bikin dua codebase (backend API + frontend terpisah). Data dikirim dari controller sebagai "props" langsung ke komponen React.

**Q: Kenapa confidence divalidasi `between:0,100`?**
> A: Karena confidence adalah persentase, di luar rentang itu berarti data invalid dari model.

**Q: Bagaimana alur data dari model sampai tampil di dashboard?**
> A: Model kirim `POST /api/classifications` dengan `filename`, `prediction`, `confidence` → `CnsClassificationController@store` validasi → `SupabaseService@insertHistory` simpan ke tabel `histories` → dashboard panggil `getHistories()` → data di-map (`mapSupabaseToCns`) → dikirim ke React sebagai props → dirender.

**Q: Mengapa tabel `histories` bisa dipakai padahal datanya di Supabase?**
> A: `HistoryController@index` memakai `History::hydrate($data)` — Eloquent "menghidupkan" array dari Supabase jadi instance model tanpa query ke DB lokal. Jadi kita dapat fasilitas Eloquent/Resource tapi datanya tetap dari Supabase. (Ini contoh bagus buat menjelaskan fleksibilitas Laravel!)

**Q: Bagaimana metrik performa model (precision/recall/F1, confusion matrix) dihitung dari data riwayat?**
> A: Data riwayat hanya menyimpan prediksi + confidence (tanpa label aktual). Jadi dipakai **proxy confidence**: prediksi dianggap "benar" bila `confidence >= ambang` (default 90%). Akurasi global = % prediksi benar; precision = benar/(benar+salah) per kelas; recall memperkirakan false negative dari error kelas lain yang didistribusikan proporsional; F1 = harmonic mean-nya. Ambang bisa diubah via query `?confidence_threshold=`.

**Q: Apa kelemahan / pengembangan ke depan?**
> A: Metrik saat ini sudah dihitung dari data riwayat real (dengan estimasi proxy confidence). Ke depannya bisa: integrasi langsung ke model AI (bukan simulasi), menambahkan field **ground truth / label aktual** dari model supaya precision/recall/F1 bisa dihitung tanpa proxy, ekspor data, atau notifikasi real-time (WebSocket).

---

## 9. Cara Menjalankan Proyek (Kalau Ditekan "Tunjukkan!")

```bash
# 1. Install dependency
composer install
npm install

# 2. Setup environment (pastikan isi SUPABASE_URL & SUPABASE_KEY di .env)
copy .env.example .env
php artisan key:generate

# 3. Siapkan database lokal + file sqlite
php artisan migrate

# 4. Build frontend
npm run build

# 5. Jalankan server + vite dev (atau pakai satu perintah):
composer run dev
# atau manual:
php artisan serve
npm run dev
```

> Jika error `ViteException: Unable to locate file in Vite manifest` → tinggal jalankan `npm run build`.

---

## 10. Tips Presentasi (Receh Tapi Ampuh)

1. **Mulai dari masalah** → solusi → demo → kesimpulan. Jangan langsung masuk kode.
2. **Demo urutan:**
   - Dashboard: tunjukkan statistik & grafik.
   - Halaman Predict: unggah/set preset → jalankan → tampilkan hasil + confidence → simpan.
   - Riwayat: tunjukkan data baru masuk, coba search & filter.
   - (Opsional) Analytics: tunjukkan metrik & confusion matrix.
3. **Kalau ditanya detail kode,** ingat 3 file ini: `routes/web.php`, `CnsClassificationController.php`, `SupabaseService.php`. Jelaskan alurnya, selesai.
4. **Jangan bilang "saya bikin model AI-nya"** kecuali memang benar — proyek ini adalah sistem monitoring/penerima hasil klasifikasi.
5. **Istilah wajib diucapkan dengan percaya diri:** *Inertia.js, Wayfinder, Supabase REST API, Fortify, Tailwind, SPA.*

---

*Semoga lancar sidangnya! Kalau ada yang kurang jelas, baca file: `routes/web.php` → `app/Http/Controllers/CnsClassificationController.php` → `app/Services/SupabaseService.php` → `resources/js/pages/*`. Itu sudah 90% isi proyek.* 🎓
