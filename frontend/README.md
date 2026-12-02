# NEXORA – Frontend v2 (Vue 3, tema terang)

Frontend untuk backend `nexora-backend` (Spring Boot + JWT).

**Stack:** Vue 3 (Composition API) · Vite · Vue Router · Pinia · Axios · Tailwind CSS 4 · qrcode

**Tampilan (v2):** terang dan segar (latar krem/putih, warna pastel, bayangan lembut, tanpa garis hitam tebal), ornamen melayang, pita berjalan, grid event **4 kolom** di layar lebar. Warna dan emoji tiap event dibuat otomatis dari kategori dan ID (`src/utils/theme.js`); bila event punya URL gambar, gambar itu yang dipakai.

## Menjalankan

1. **Backend:** jalankan MySQL (port 3307, database `nexora_db`) lalu `./mvnw spring-boot:run`
   (default `http://localhost:8080`).
2. **Terapkan patch backend** di `BACKEND_PATCH.md` (minimal bagian CORS), lalu restart backend.
3. **Frontend** (butuh Node.js 18+):

   ```bash
   npm install
   npm run dev
   ```

   Buka `http://localhost:5173`.

Alamat API diatur di `.env` (`VITE_API_URL`, default `http://localhost:8080/api`).

## Halaman per peran

| Peran | Halaman |
|---|---|
| Tamu | Beranda (cari, filter kategori), detail event, masuk, daftar |
| ATTENDEE | Pesan tiket di detail event, **Tiket saya** (kode booking + QR) |
| ORGANIZER | **Event saya**: buat/ubah/hapus/publikasikan event, kelola jenis tiket, statistik, daftar peserta |
| ADMIN | **Panel admin**: ubah status/hapus event, ubah peran/hapus pengguna, CRUD kategori |

Akun organizer dan admin untuk pengembangan dibuat oleh `DevelopmentDataInitializer` di backend
(lihat file itu untuk email dan kata sandinya). Akun baru yang mendaftar lewat FE selalu ATTENDEE.

## Struktur

```
src/
├── api/         http.js (axios + token + error), index.js (semua endpoint)
├── stores/      auth.js (Pinia: login, register, logout, role)
├── router/      rute + guard per peran
├── views/       Home, EventDetail, Login, Register, MyBookings,
│                Organizer, EventForm, EventManage, Admin
├── components/  Navbar, EventCard
└── utils/       format.js (rupiah, tanggal)
```
