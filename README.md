# ALTRA-BILLING

## Tentang Aplikasi

**ALTRA-BILLING** adalah aplikasi manajemen penagihan layanan internet (*WiFi Billing Management System*) yang dirancang khusus untuk pengusaha **RT-RW Net**, **ISP Lokal**, **Admin Operasional**, dan **Kolektor Lapangan**.

Aplikasi ini dibangun dengan arsitektur modern yang ringan (*zero-build*, berjalan tanpa server database yang rumit), responsif di komputer maupun smartphone, serta sudah terintegrasi dengan **Message Template Studio** untuk mengirim pengingat tagihan dan struk pembayaran otomatis melalui **WhatsApp Gateway API** dan **Telegram Bot API**.

### Target Pengguna
- **Pemilik Usaha / ISP Lokal:** Memantau arus kas, grafik pendapatan bulanan, tunggakan, dan tingkat kolektibilitas secara real-time.
- **Admin Operasional:** Mengelola data pelanggan, paket bandwidth, penerbitan tagihan massal, isolir, ekspor/impor Excel, serta mengatur akun kolektor.
- **Kolektor Lapangan:** Menggunakan akun khusus dengan akses terbatas untuk mencatat pelunasan tagihan di lapangan, mencetak struk thermal, dan melihat rekap setoran pribadi.
- **Pelanggan WiFi:** Mengakses **Portal Pelanggan** secara mandiri cukup dengan memasukkan nomor WhatsApp untuk melihat status tagihan, mengunduh invoice PDF, dan konfirmasi pembayaran.

---

## 1. Fitur Utama

1. **Dashboard & Analitik Real-Time**
   - Kartu KPI (Pelanggan Aktif/Isolir, Pendapatan Bulan Ini, Total Tunggakan, Jumlah Tagihan Belum Bayar, dan Persentase Kolektibilitas).
   - Grafik tren pemasukan 6 bulan terakhir & distribusi status invoice menggunakan **Chart.js**.
2. **Manajemen Pelanggan & Paket Internet**
   - CRUD lengkap pelanggan (Nama, No. WA dengan normalisasi otomatis `08` → `628`, Username PPPoE/IP, Paket, Tanggal Jatuh Tempo, Status Aktif/Isolir).
   - Fitur **Export Excel (`.xlsx`)** dan **Import Pelanggan (`.xlsx` / `.csv`)** dilengkapi contoh format siap unduh.
3. **Tagihan & Pembayaran**
   - **Generate Tagihan Massal** otomatis anti-duplikasi untuk seluruh pelanggan aktif.
   - Pencatatan pelunasan (Tunai, Transfer Bank, QRIS) dengan dukungan biaya tambahan/denda dan diskon.
   - Cetak **Invoice Standar A4** dan **Struk Thermal 80mm** dalam format PDF.
4. **Laporan Keuangan**
   - Filter rentang tanggal, ringkasan per metode pembayaran, **Export Excel (`.xlsx`)**, **Export PDF**, dan kirim ringkasan harian langsung ke Telegram Admin.
5. **Message Template Studio (WhatsApp & Telegram)**
   - 8 template pesan profesional bawaan (Pengingat H-3, Jatuh Tempo Hari-H, Konfirmasi Lunas, Pemberitahuan Isolir).
   - Editor variabel dinamis (`{nama}`, `{tagihan}`, `{jatuh_tempo}`, dll.), konverter format WA ↔ Telegram, **Live Preview bubble chat**, serta halaman Uji Kirim API dan riwayat log.
6. **Multi-Role Login & Keamanan Akun**
   - Pemisahan hak akses **Admin** dan **Kolektor** (Kolektor hanya dapat membuka *Tagihan & Bayar* serta *Akun Saya*).
   - Fitur **Ganti Password Sendiri** dengan verifikasi password lama untuk semua role.
7. **Portal Khusus Pelanggan**
   - Cek rincian tagihan & riwayat pembayaran cukup dengan nomor WhatsApp tanpa perlu login.
8. **Kustomisasi & Manajemen Data**
   - Mode **Terang / Gelap (Light/Dark Mode)** + 5 pilihan warna aksen.
   - **Backup & Restore Database (`.json`)** serta tombol **Hapus Data Dummy**.

---

## 2. Kebutuhan Sistem

| Mode Penggunaan | Kebutuhan Minimal |
| :--- | :--- |
| **Web Browser (Lokal / GitHub Pages)** | Browser modern (Google Chrome, Mozilla Firefox, Microsoft Edge, atau Safari versi terbaru) di Windows, Linux, macOS, Android, atau iOS. |
| **Aplikasi Desktop Linux (Paket Jadi)** | Linux 64-bit (Ubuntu 20.04+, Debian 11+, Linux Mint, Pop!_OS, Fedora, dll.) dengan RAM minimal 2 GB. |
| **Build dari Source Code (Developer)** | **Node.js v20+** dan **npm** terpasang di sistem Linux. |

---

## 3. Tahapan Instalasi

### Tahap 1: Menyiapkan Paket `altra-billing.zip`

Jika Anda belum memiliki file `altra-billing.zip`:
1. Unduh file aplikasi utama **`altra-billing.html`** dari panel editor.
2. Buka **`Generator altra-billing.zip Otomatis`** (`zip-generator.html`), unggah `altra-billing.html`, lalu klik **Download `altra-billing.zip`**.
3. Ekstrak file `altra-billing.zip` di komputer Anda:
   - **Windows / macOS:** Klik kanan `altra-billing.zip` → **Extract All / Unzip**.
   - **Linux (Terminal):**
     ```bash
     unzip altra-billing.zip
     cd altra-billing
     ```

Pastikan struktur folder `altra-billing/` terlihat seperti berikut:
```text
altra-billing/
├── .github/workflows/release-linux.yml
├── scripts/build-linux.sh
├── .gitignore
├── index.html
├── main.js
├── package.json
└── README.md
```

---

### Tahap 2: Pilih Metode Instalasi

#### Opsi A — Menjalankan Langsung di Browser (Paling Cepat, Tanpa Install)
Cocok untuk penggunaan cepat di satu komputer kasir/admin secara lokal.

1. Buka folder hasil ekstrak (`altra-billing/`).
2. Klik dua kali file **`index.html`** untuk membukanya langsung di Google Chrome, Edge, atau Firefox.
3. Aplikasi langsung siap digunakan (data tersimpan otomatis di browser).

---

#### Opsi B — Deploy Online via GitHub Pages (Gratis & Bisa Diakses dari HP)
Cocok agar aplikasi dapat diakses melalui browser HP oleh kolektor lapangan maupun pelanggan (**Portal Pelanggan**).

1. Buat repositori baru di [github.com/new](https://github.com/new) (misalnya: `altra-billing`, pilih *Public* agar dapat memakai GitHub Pages gratis).
2. Unggah seluruh isi folder `altra-billing/` ke repositori tersebut (via web GitHub atau terminal Git):
   ```bash
   git init
   git add .
   git commit -m "feat: initial release ALTRA-BILLING v1.0.0"
   git branch -M main
   git remote add origin https://github.com/<USERNAME>/altra-billing.git
   git push -u origin main
   ```
3. Buka tab **Settings → Pages** di repositori GitHub Anda.
4. Pada bagian **Build and deployment**, pilih:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` dan folder `/ (root)`
5. Klik **Save** dan tunggu 1–2 menit. Aplikasi akan aktif di:
   - **Dashboard Admin & Kolektor:** `https://<USERNAME>.github.io/altra-billing/`
   - **Portal Cek Tagihan Pelanggan:** `https://<USERNAME>.github.io/altra-billing/?portal=pelanggan`

---

#### Opsi C — Aplikasi Desktop Linux (AppImage, `.deb`, `.tar.gz`)

##### 1. Instalasi dari Paket Rilis Jadi
Jika Anda sudah mengunduh paket rilis dari menu **Releases** di GitHub (atau dari folder `dist/` hasil build):

- *(Opsional namun Disarankan)* **Verifikasi Integritas File dengan SHA-256:**
  ```bash
  sha256sum -c SHA256SUMS.txt
  ```

- **Format `.deb` (Ubuntu / Debian / Linux Mint / Pop!_OS):**
  ```bash
  sudo apt update
  sudo apt install ./altra-billing-1.0.0-linux-x64.deb
  ```
  Setelah terpasang, buka **ALTRA-BILLING** langsung dari menu aplikasi (*Application Launcher*) Linux Anda.

- **Format `.AppImage` (Semua Distro Linux, Portabel Tanpa Install):**
  ```bash
  chmod +x altra-billing-1.0.0-linux-x64.AppImage
  ./altra-billing-1.0.0-linux-x64.AppImage
  ```

- **Format `.tar.gz` (Arsip Binari Portabel):**
  ```bash
  tar -xzf altra-billing-1.0.0-linux-x64.tar.gz
  cd altra-billing-1.0.0-linux-x64
  ./altra-billing
  ```

##### 2. Build Mandiri dari Source Code di Linux
1. Pastikan **Node.js v20+** dan **npm** sudah terpasang:
   ```bash
   node -v
   npm -v
   ```
   *(Jika belum terpasang di Ubuntu/Debian, instal dengan: `curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt install -y nodejs`)*
2. Masuk ke folder `altra-billing/`, beri izin eksekusi pada skrip build, lalu jalankan:
   ```bash
   chmod +x scripts/build-linux.sh
   ./scripts/build-linux.sh
   ```
3. Setelah selesai, paket siap pakai (`*.AppImage`, `*.deb`, `*.tar.gz`, dan `SHA256SUMS.txt`) akan tersedia di dalam folder **`dist/`**.

*(Tips: Anda juga dapat memicu build & rilis otomatis di GitHub Actions tanpa build lokal dengan perintah `git tag v1.0.0 && git push origin v1.0.0`, lalu mengunduh paketnya dari menu **Releases** GitHub.)*

---

## 4. Konfigurasi Awal Setelah Instalasi (Wajib)

Setelah aplikasi berhasil dibuka untuk pertama kali, lakukan 5 langkah berikut sebelum digunakan operasional:

1. **Login Menggunakan Akun Default:**
   - **Admin Utama:** Username `admin` | Password `admin123`
   - **Kolektor Lapangan:** Username `kolektor1` | Password `123456`
2. **Ganti Password Default (Wajib):**
   - Buka menu **Akun Saya** → isi formulir **Ganti Password Sendiri** untuk mengamankan akun Admin dan Kolektor.
3. **Hapus Data Dummy:**
   - Buka menu **Integrasi API & Set** → klik **Hapus Data Dummy** pada bagian *Manajemen Database Lokal*.
4. **Lengkapi Profil Usaha / ISP:**
   - Di menu **Integrasi API & Set**, isi **Nama ISP**, **Alamat**, **No. CS/Admin**, **Zona Waktu (WIB/WITA/WIT)**, dan **Informasi Rekening / QRIS**, lalu klik **Simpan Semua Pengaturan**.
5. **Hubungkan WhatsApp Gateway & Telegram Bot (Opsional):**
   - Masukkan **URL Endpoint & API Key WhatsApp** (mendukung Fonnte, Wablas, atau self-hosted Baileys) serta **Bot Token & Chat ID Telegram**, lalu uji menggunakan tombol **Tes Koneksi**.

---

## 5. Tips Keamanan, Perawatan Data & Troubleshooting

- **Backup Data Rutin:** Karena database berjalan di penyimpanan lokal (`LocalStorage`), lakukan **Backup Database (`.json`)** minimal seminggu sekali melalui menu **Integrasi API & Set**.
- **Jaga Kerahasiaan File Backup:** Jangan pernah mengunggah file hasil backup (`*Backup*.json`) ke repositori GitHub publik karena berisi data pelanggan dan token API Anda.
- **Privasi Portal Pelanggan:** Pastikan data dummy sudah dihapus agar tidak ada contoh nomor WhatsApp yang tampil di halaman Portal Pelanggan.
- **Troubleshooting AppImage di Ubuntu 22.04/24.04 (`dlopen(): error loading libfuse.so.2`):**
  Pasang FUSE2 terlebih dahulu dengan perintah:
  ```bash
  sudo apt install libfuse2
  ```
  *(Atau jalankan sementara dengan flag `--appimage-extract-and-run`.)*



# Panduan Instalasi ALTRA-BILLING di STB Armbian

Karena **STB Armbian** (seperti HG680P, B860H, dll.) menggunakan arsitektur **ARM** dengan RAM terbatas (1–2 GB), cara terbaik dan paling ringan untuk menjalankan **ALTRA-BILLING** adalah menjadikannya **Web Server Lokal menggunakan Nginx**.

Dengan metode ini, STB Anda akan menjadi server billing lokal 24 jam yang hemat daya, dan aplikasinya bisa langsung dibuka dari **HP Kolektor, Laptop Admin, maupun HP Pelanggan** melalui jaringan WiFi/LAN yang sama.

---

## Metode 1: Instalasi Permanen dengan Nginx (Direkomendasikan)

Metode ini sangat stabil dan otomatis berjalan kembali setiap kali STB mati lampu / restart.

### Langkah 1: Masuk ke STB Armbian via SSH
Buka terminal (Windows CMD/PowerShell, PuTTY, Termux, atau Linux) lalu login ke STB Anda:
```bash
ssh root@IP_STB_ANDA
```
*(Ganti `IP_STB_ANDA` dengan IP lokal STB, misalnya `192.168.1.50`.)*

### Langkah 2: Update Sistem & Install Git + Nginx
```bash
apt update
apt install -y git nginx
```

### Langkah 3: Clone Repositori GitHub Anda
Unduh source code langsung ke direktori web server `/var/www/altra-billing`:
```bash
rm -rf /var/www/altra-billing
git clone https://github.com/adhyhimlu-hue/altra-billing.git /var/www/altra-billing
```

Pastikan file `index.html` sudah ada di dalam folder tersebut:
```bash
ls -la /var/www/altra-billing
```
*(Catatan: Jika `index.html` ternyata berada di dalam subfolder seperti `/var/www/altra-billing/altra-billing/index.html`, sesuaikan baris `root` pada Langkah 4 menjadi `/var/www/altra-billing/altra-billing;`.)*

### Langkah 4: Buat Konfigurasi Server Nginx
Kita gunakan port **`8088`** agar tidak bentrok dengan layanan lain yang mungkin sudah terpasang di STB (seperti CasaOS, Pi-hole, atau web panel lainnya).

Jalankan perintah berikut untuk membuat file konfigurasi:
```bash
cat << 'EOF' > /etc/nginx/sites-available/altra-billing
server {
    listen 8088;
    listen [::]:8088;
    server_name _;

    root /var/www/altra-billing;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
EOF
```
*(Jika ingin memakai port standar `80` tanpa mengetik `:8088`, pastikan tidak ada aplikasi lain di port 80, lalu ganti `8088` menjadi `80`.)*

### Langkah 5: Aktifkan Konfigurasi & Jalankan Nginx
```bash
ln -sf /etc/nginx/sites-available/altra-billing /etc/nginx/sites-enabled/altra-billing
nginx -t
systemctl enable nginx
systemctl restart nginx
```
Pastikan perintah `nginx -t` menampilkan pesan **`syntax is ok`** dan **`test is successful`**.

### Langkah 6: Buka Aplikasi di Browser
Cek alamat IP STB Anda jika belum tahu:
```bash
hostname -I
```
Lalu buka browser di HP atau laptop yang terhubung ke jaringan yang sama:
- **Dashboard Admin & Kolektor:** `http://<IP-STB>:8088/`
- **Portal Cek Tagihan Pelanggan:** `http://<IP-STB>:8088/?portal=pelanggan`

---

## Metode 2: Uji Coba Cepat Tanpa Nginx (Pakai Python3)

Jika Anda hanya ingin mencoba cepat tanpa menginstal Nginx (Python3 biasanya sudah bawaan di Armbian):

```bash
git clone https://github.com/adhyhimlu-hue/altra-billing.git ~/altra-billing
cd ~/altra-billing
python3 -m http.server 8088
```
Lalu buka `http://<IP-STB>:8088/` di browser. *(Tekan `Ctrl + C` untuk menghentikan server.)*

---

## Cara Update Aplikasi dari GitHub

Jika suatu saat Anda memperbarui kode di GitHub, cukup jalankan 2 baris ini di STB Armbian:
```bash
cd /var/www/altra-billing
git pull origin main
```
Lalu refresh browser Anda (`Ctrl + F5`).

---

## Catatan Penting Penggunaan di STB Armbian

1. **Jangan Install Versi Electron (`.deb` / `.AppImage`) di STB:** Paket Electron yang dibuat sebelumnya dikhususkan untuk PC/Laptop Linux 64-bit (`x64`) dengan tampilan desktop. Menjalankan lewat **Nginx** di STB Armbian jauh lebih ringan (hanya memakai ~5–10 MB RAM).
2. **Penyimpanan Data (`LocalStorage`):** Database default ALTRA-BILLING tersimpan di browser perangkat yang membukanya. Jika Anda menginput data di Laptop Admin dan ingin memindahkannya ke HP/perangkat lain, gunakan fitur **Backup Database (`.json`)** dan **Restore Database (`.json`)** di menu *Integrasi API & Set*.
3. **Firewall (Jika Tidak Bisa Diakses dari HP):** Jika browser tidak bisa membuka port `8088` karena firewall UFW aktif di Armbian, izinkan portnya dengan:
   ```bash
   ufw allow 8088/tcp
   ```
4. **Koneksi Internet untuk CDN:** Pastikan perangkat yang membuka halaman web terhubung ke internet agar tampilan Tailwind CSS, ikon FontAwesome, grafik Chart.js, dan fitur ekspor PDF/Excel termuat sempurna.

