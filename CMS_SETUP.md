# CMS Masjid Fathun Qarib

CMS ini memakai Google Apps Script sebagai backend, Google Sheets untuk data, dan Google Drive untuk poster. Endpoint `getAll` bersifat baca-publik untuk layar TV; semua perubahan admin memerlukan sesi yang diterbitkan setelah PIN diverifikasi di server.

## Menyiapkan backend

1. Buat atau buka project Google Apps Script, lalu salin isi `code.gs` ke project tersebut. Kode sudah dikonfigurasi untuk memakai ID spreadsheet dan folder Drive yang diberikan.
2. Pada **Project Settings > Script Properties**, tambahkan `ADMIN_PIN` dengan PIN admin pilihan Anda. PIN disimpan di server, bukan di request perubahan data. Gunakan PIN yang kuat untuk deployment publik.
3. Pastikan akun yang menjalankan Apps Script memiliki akses edit ke spreadsheet dan folder Drive tersebut.
4. Simpan project, lalu jalankan `setupDatabase()` satu kali dari editor Apps Script dan setujui izin Google Sheets serta Google Drive.
5. Deploy sebagai **Web app** dengan **Execute as: Me**. Untuk layar TV publik, izinkan akses baca sesuai kebijakan organisasi. Perubahan data tetap dilindungi autentikasi sesi.
6. Salin URL deployment yang berakhiran `/exec`.

`setupDatabase()` membuat sheet yang belum ada pada spreadsheet tersebut. Data contoh hanya ditambahkan pada sheet yang masih kosong; jangan jalankan ulang jika sheet kosong memang disengaja. Poster yang diunggah disimpan di folder Drive yang dikonfigurasi dan folder tersebut dibuat dapat dilihat melalui tautan.

Setelah memperbarui `code.gs`, deploy versi baru Web App agar fitur terbaru aktif. Admin dapat mengatur informasi rekening infak dan sedekah pada **Pengaturan & API**. QR yang diunggah disimpan di folder Drive media dan ditampilkan pada layar TV.

## Menghubungkan halaman

URL Web App yang diberikan sudah menjadi URL bawaan halaman dan akan digunakan otomatis pada browser baru. Jika perlu mengganti endpoint, masuk ke panel admin lalu pilih **Pengaturan & API** dan simpan URL baru. Kolom tersebut juga bisa dikosongkan untuk kembali ke mode lokal.

Masuk menggunakan nilai `ADMIN_PIN` pada Script Properties. PIN lokal `1122` hanya berlaku saat URL CMS dikosongkan; PIN tersebut tidak mengautentikasi perubahan ke backend. URL yang diubah disimpan per browser. Poster yang diunggah ke Drive dibuat dapat dilihat melalui tautan agar bisa tampil di layar TV.

Perubahan admin langsung diperbarui pada tab layar TV di browser yang sama. Layar pada perangkat lain menyinkronkan data dari Apps Script setiap 15 detik.

## Lokasi jadwal shalat

Halaman meminta izin lokasi browser dan menghitung jadwal berdasarkan koordinat perangkat secara lokal. Jika izin ditolak atau lokasi tidak tersedia, jadwal memakai koordinat default Banda Aceh. Vercel menggunakan HTTPS agar geolocation browser dapat berfungsi; koordinat tidak dikirim ke Apps Script.

## Deploy tampilan web ke Vercel

1. Import folder proyek ini ke Vercel atau hubungkan repositorinya.
2. Pilih preset **Other** dan biarkan Build Command kosong. `index.html` berada di root sehingga dapat disajikan langsung.
3. Deploy. File `code.gs` tidak ikut dikirim oleh `.vercelignore`; backend tetap dijalankan sebagai Google Apps Script, bukan di Vercel.
