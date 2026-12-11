# ALTRA-BILLING — Armbian STB Edition

**ALTRA-BILLING** adalah sistem manajemen penagihan WiFi (*RT-RW Net / ISP Lokal*) yang dirancang ringan untuk berjalan **24 jam non-stop di STB Armbian** (HG680P, B860H, Orange Pi, Raspberry Pi, dll.) dengan **database terpusat**, **monitor suhu CPU/RAM STB**, serta **mesin Cron otomatis** untuk penerbitan tagihan dan pengiriman notifikasi WhatsApp & Telegram.

---
<img width="762" height="345" alt="image" src="https://github.com/user-attachments/assets/c12e149c-8611-43a9-a7bf-278e015b7c3f" />

<img width="744" height="351" alt="image" src="https://github.com/user-attachments/assets/c168718e-6af4-42d7-bc78-54d1882703b5" />

---
## Keunggulan Edisi Armbian STB
- **Super Ringan (Zero-Dependency):** Backend `server.js` hanya memakai modul bawaan Node.js tanpa `node_modules` sehingga hemat RAM (< 40 MB) di STB Armbian.
- **Database Terpusat Real-Time (`STB Server Sync`):** Admin, semua Kolektor lapangan, dan Portal Pelanggan berbagi data yang sama secara real-time di `/var/www/altra-billing/data/database.json` (penulisan atomik aman mati lampu + backup harian 14 hari terakhir).
- **Monitor Hardware STB di Dashboard:** Pantau **Suhu CPU (°C)**, **Penggunaan RAM**, **Uptime**, dan jalankan **Cron Manual** langsung dari menu *Integrasi API & Set*.
- **Otomasi Cron Harian (08:00):** Otomatis menerbitkan tagihan bulanan anti-duplikasi, memperbarui status Jatuh Tempo, mengirim pengingat WhatsApp (**H-3**, **Hari-H**, **Isolir H+3**), dan mengirim rekap harian ke Telegram Admin.

---

## Instalasi Cepat 1 Langkah di STB Armbian

Masuk ke STB Armbian Anda melalui SSH (`ssh root@IP_STB_ANDA`), lalu jalankan:

```bash
git clone https://github.com/adhyhimlu-hue/altra-billing.git /var/www/altra-billing
cd /var/www/altra-billing
sudo bash install-armbian.sh
```

Skrip `install-armbian.sh` akan secara otomatis:
1. Memasang **Node.js v20 LTS** (jika belum ada).
2. Mengonfigurasi layanan **`systemd` (`altra-billing.service`)** agar otomatis menyala setiap kali STB di-reboot.
3. Memasang **Cron Job harian pukul 08:00** di `crontab`.
4. Membuka port **`8088/tcp`** di firewall (jika UFW aktif).

### Akses Aplikasi Setelah Instalasi
- **Dashboard Admin & Kolektor:** `http://<IP-STB>:8088/`
- **Portal Cek Tagihan Pelanggan:** `http://<IP-STB>:8088/?portal=pelanggan`

---

## Akun Default (Login Awal)

| Role | Username | Password | Hak Akses |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` | Akses penuh semua menu + Monitor STB & Cron |
| **Kolektor** | `kolektor1` | `123456` | Hanya Tagihan & Bayar + Akun Saya |

> **Penting:** Segera ubah password default melalui menu **Akun Saya → Ganti Password Sendiri** dan hapus data dummy melalui **Integrasi API & Set → Hapus Data Dummy**.

---

## Perintah Pengelolaan STB Armbian

```bash
# Cek status server ALTRA-BILLING
systemctl status altra-billing

# Restart server
systemctl restart altra-billing

# Lihat log real-time
journalctl -u altra-billing -f

# Uji jalankan Cron penagihan secara manual
curl -X POST http://127.0.0.1:8088/api/cron/run

# Update aplikasi dari GitHub (data pelanggan di folder data/ tetap aman)
cd /var/www/altra-billing && git pull origin main && systemctl restart altra-billing
```

---

## Fitur Lengkap
1. **Dashboard & Grafik Chart.js** (KPI, tren pendapatan 6 bulan, status invoice).
2. **Pelanggan & Paket Bandwidth** (CRUD, normalisasi WA `08` → `628`, Export/Import Excel `.xlsx`/`.csv`).
3. **Tagihan & Pembayaran** (Generate massal, pelunasan Tunai/Transfer/QRIS, cetak PDF **Invoice A4** & **Struk Thermal 80mm**).
4. **Message Template Studio** (8 template WA & Telegram bawaan, editor variabel dinamis, Live Preview bubble chat, log API).
5. **Multi-Role Admin & Kolektor** + **Ganti Password Sendiri** + **Portal Pelanggan via No. WA**.
6. **Tema Terang / Gelap + 5 Warna Aksen** + **Backup/Restore JSON**.
