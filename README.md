<h1 align="center">
  <img src="images/Logo.png" width="88" alt=""><br>
  PhotoCkrek
</h1>

<p align="center">
  Ambil foto langsung dari browser, susun menjadi strip foto, lalu unduh atau kirim hasilnya lewat email.
</p>

<p align="center">
  <a href="https://photockrek.lovestoblog.com/"><strong>Buka PhotoCkrek</strong></a>
</p>

## Fitur utama

- **Studio foto** — Ambil 3, 4, atau 6 foto dengan hitung mundur 3, 5, atau 10 detik. Ganti kamera jika perangkat mendukungnya.
- **Pratinjau** — Periksa hasil foto, ambil ulang satu foto tanpa mengubah pengaturan sesi, atau ulangi seluruh sesi.
- **Editor** — Pilih dari lima bingkai dan tiga tata letak (vertikal, horizontal, atau kotak). Sesuaikan warna, terapkan filter, lalu tambahkan stiker dan teks.
- **Unduh Foto** — Simpan foto asli satu per satu dari halaman hasil atau unduh strip foto yang sudah diedit dalam format JPG.
- **Kirim ke Email** — Kirim strip foto sebagai lampiran JPG melalui Brevo. Sesuaikan subjek email dan tambahkan pesan pribadi untuk penerima.
- **Kirim Penilaian** — Beri nilai 1–5 bintang, pilih alasan, dan tambahkan saran tentang pengalaman menggunakan PhotoCkrek.

## Menjalankan PhotoCkrek

Untuk mencoba kamera, editor, dan unduhan, siapkan PHP, browser modern, serta perangkat berkamera. MySQL, Brevo, dan n8n hanya diperlukan untuk [fitur tambahan](#konfigurasi-tambahan).

### Dengan XAMPP di Windows

1. Salin folder proyek ke `C:\xampp\htdocs\photockrek`. Pastikan `index.php` berada langsung di dalam folder `photockrek`.
2. Buka **XAMPP Control Panel** dan jalankan **Apache**.
3. Buka [http://localhost/photockrek/](http://localhost/photockrek/).

### Dengan server bawaan PHP

Jika perintah `php` sudah tersedia, buka terminal di folder yang berisi `index.php` dan jalankan perintah berikut.

```sh
php -S localhost:8000
```

Buka [http://localhost:8000](http://localhost:8000). Tekan `Ctrl+C` di terminal untuk menghentikan server.

### Mencoba sesi pertama

1. Klik **Mulai Ckrek!** di beranda, lalu pilih **Aktifkan Kamera** dan izinkan akses kamera.
2. Pilih jumlah foto, waktu hitung mundur, tata letak, dan bingkai. Klik **Mulai Sesi**.
3. Periksa foto di halaman hasil. Jika satu foto perlu diganti, klik **Ambil Ulang** pada foto tersebut.
4. Pilih **Lanjut ke Editor**, lalu sesuaikan bingkai, filter, dan tata letak foto.

> Jika kamera tidak muncul, periksa izin kamera di browser. Gunakan `localhost` untuk pengujian di komputer sendiri dan HTTPS saat membuka situs melalui domain hosting.

### Mengunduh foto, mengirim email, dan memberi penilaian

| Tujuan | Langkah |
| --- | --- |
| Unduh foto asli | Di halaman hasil, klik ikon unduh di pojok kanan atas foto yang ingin disimpan. |
| Unduh strip foto | Di editor, klik **Unduh Foto** untuk menyimpan `PhotoCkrek-Memories.jpg`. |
| Kirim foto lewat email | Di editor, klik **Kirim ke Email**, masukkan alamat penerima, periksa subjek, lalu klik **Kirim Foto**. Nama penerima dan pesan pribadi bersifat opsional. |
| Kirim penilaian | Formulir muncul saat unduhan dimulai dari editor. Setelah mengirim foto lewat email, kamu juga bisa membukanya lewat **Beri Penilaian** di halaman konfirmasi. Pilih jumlah bintang dan alasan, lalu klik **Kirim Penilaian**. |

Penilaian bersifat opsional. Pilih **Nanti saja** untuk menutup formulir tanpa mengganggu unduhan.

## Konfigurasi tambahan

Buat hanya file konfigurasi yang diperlukan di folder `config/`. Jika file sudah ada, periksa pengaturannya sebelum mencoba aplikasi agar data uji masuk ke layanan yang tepat. Ketiga file berikut sudah tercantum di [`.gitignore`](.gitignore). Simpan kata sandi, kunci API, dan token di file lokal tersebut.

<details>
<summary><strong>MySQL · Pencatatan sesi dan riwayat email</strong></summary>

Jalankan **MySQL** di XAMPP. Buka [phpMyAdmin](http://localhost/phpmyadmin/), buat database `photockrek`, lalu pilih database tersebut. Di tab **SQL**, jalankan contoh skema minimal berikut. Kolomnya mengikuti kueri di [`api/save_session.php`](api/save_session.php) dan [`api/log_email.php`](api/log_email.php).

```sql
CREATE TABLE IF NOT EXISTS photobooth_sessions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    frame_name VARCHAR(30) NOT NULL,
    layout_name VARCHAR(30) NOT NULL,
    photo_count TINYINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS email_logs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    session_id INT UNSIGNED NULL,
    recipient_name VARCHAR(80) NOT NULL,
    recipient_email VARCHAR(254) NOT NULL,
    email_subject VARCHAR(120) NOT NULL,
    status VARCHAR(20) NOT NULL,
    sent_at DATETIME NOT NULL
) DEFAULT CHARSET=utf8mb4;
```

Aktifkan ekstensi PHP `pdo_mysql` dan `mbstring`. File `config/database.php` harus menyediakan koneksi `$pdo`. Sesuaikan contoh ini dengan akun MySQL lokal.

```php
<?php
$pdo = new PDO(
    'mysql:host=localhost;dbname=photockrek;charset=utf8mb4',
    'nama_pengguna_lokal',
    'kata_sandi_lokal',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
);
```

Aplikasi tetap mencoba mencatat sesi meskipun koneksi database belum disiapkan. Jika pencatatan gagal, pengguna tetap bisa melanjutkan ke halaman hasil.

</details>

<details>
<summary><strong>Brevo · Pengiriman foto melalui email</strong></summary>

Aktifkan ekstensi PHP `curl` dan verifikasi alamat pengirim di Brevo. Isi `config/brevo.php` dengan kunci API dan identitas pengirim.

```php
<?php
return [
    'api_key' => '',
    'sender_name' => 'PhotoCkrek',
    'sender_email' => '',
];
```

[`api/send_email.php`](api/send_email.php) memanggil API Brevo melalui cURL dan menggunakan templat dengan `templateId` bernilai `1`. Sesuaikan ID dengan templat aktif di akun Brevo. Templat menerima parameter `recipient_name` dan `message`. Batas ukuran lampiran JPG di aplikasi adalah 10 MB.

</details>

<details>
<summary><strong>n8n · Penilaian dan saran pengguna</strong></summary>

Aktifkan ekstensi PHP `curl`. Siapkan webhook `POST` di n8n dengan autentikasi header `X-PhotoCkrek-Token`. Masukkan URL produksi dan token yang sama di `config/n8n.php`.

```php
<?php
return [
    'feedback_webhook_url' => '',
    'feedback_webhook_token' => '',
    'timeout_seconds' => 15,
];
```

[`api/submit_feedback.php`](api/submit_feedback.php) meneruskan penilaian 1–5 bintang, alasan, dan saran. Alamat email untuk promosi hanya diteruskan jika pengguna memberikan persetujuan.

</details>

## Struktur proyek

| Bagian | Fungsi |
| --- | --- |
| [`index.php`](index.php), [`gallery.php`](gallery.php), [`about.php`](about.php) | Beranda, galeri bingkai, dan informasi proyek |
| [`studio.php`](studio.php), [`result.php`](result.php), [`editor.php`](editor.php), [`success.php`](success.php) | Alur pengambilan, peninjauan, penyuntingan, dan pengiriman foto |
| [`js/`](js/) | JavaScript untuk akses kamera melalui MediaDevices, pengolahan gambar dengan Canvas, dan interaksi halaman |
| [`css/`](css/), [`images/`](images/) | Tampilan responsif, animasi, dan aset gambar |
| [`includes/`](includes/) | Navigasi, bagian bawah halaman, dan fungsi PHP bersama |
| [`api/`](api/), [`config/`](config/) | Endpoint PHP dan konfigurasi layanan |

## Penyimpanan dan privasi

Browser menyimpan foto, pengaturan sesi, dan alamat email terakhir yang digunakan di `localStorage`. Data ini dapat tetap ada setelah tab ditutup. Jika memakai komputer bersama, unduh hasil foto lalu hapus data situs dari browser.

MySQL menyimpan informasi sesi dan riwayat pengiriman, termasuk alamat penerima. Foto diproses di browser dan dikirim melalui server PHP ke Brevo saat pengguna memilih pengiriman lewat email. Aplikasi tidak menyimpan berkas foto di MySQL.
