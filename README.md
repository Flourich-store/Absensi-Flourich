# Absensi-Flourich

Repo ini berisi **dua situs statis** yang login-nya terpisah penuh:

| Situs | Folder | Untuk siapa | Isi |
| --- | --- | --- | --- |
| Aplikasi Absensi | root repo ini (`index.html`) | Karyawan | Beranda, alur absen (peta + selfie), Izin, Riwayat, Profil |
| Dashboard admin | `dashboard/` | Administrator | Dashboard, Absensi + koreksi, Persetujuan, Karyawan, Lokasi, Pengaturan, Rekap, Log, Profil |

Keduanya memakai backend Google Apps Script yang sama (`BACKEND_URL` di
`api.js` masing-masing), tetapi **kunci sesi localStorage berbeda**
(`absensi_token` vs `absensi_dash_token`), sehingga sesi tidak pernah
nyambung antar situs.

## Menjalankan lokal

```bash
# dari folder ini
python -m http.server 8080
# buka http://127.0.0.1:8080/            -> aplikasi karyawan
#      http://127.0.0.1:8080/dashboard/  -> dashboard admin
```

(GPS/kamera hanya berfungsi pada halaman HTTPS atau `localhost`.)

## Hosting

Semua path relatif, jadi cukup unggah folder ini apa adanya:

* **Satu hosting** — unggah seluruh folder; karyawan di `/`, admin di `/dashboard/`.
* **Dua hosting** — unggah folder ini untuk karyawan, lalu isi
  `var SITUS_DASHBOARD` di `api.js`; unggah isi folder `dashboard/` ke
  hosting kedua dan isi `var SITUS_APLIKASI` di `dashboard/api.js`.

Akun admin ditolak di situs karyawan dan sebaliknya — saat salah situs,
layar login menampilkan tautan ke situs yang benar.

## Catatan pemeliharaan

Inti kode (`api.js`, state, helper, login, kerangka tab, boot) dimiliki
kedua `app.js` agar tiap situs berdiri sendiri. Perubahan pada bagian inti
harus diterapkan ke **kedua berkas**. Penjaganya:

```bash
node ../tools/uji_layar.js    # navigasi, peta, pemisahan dua situs
node ../tools/uji_ikon.js     # sprite ikon tiap situs
```
