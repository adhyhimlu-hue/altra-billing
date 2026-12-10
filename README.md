# ALTRA-BILLING — Sistem Manajemen Billing WiFi & Message Template Studio

**ALTRA-BILLING** adalah aplikasi manajemen penagihan layanan internet (RT-RW Net / ISP lokal) dengan cetak invoice PDF, ekspor/impor Excel, multi-role Admin & Kolektor, Portal Pelanggan via WhatsApp, serta integrasi WhatsApp Gateway & Telegram Bot API.

## Akun Default (Login Awal)

| Role | Username | Password | Hak Akses |
| --- | --- | --- | --- |
| **Admin** | `admin` | `admin123` | Akses penuh semua menu |
| **Kolektor** | `kolektor1` | `123456` | Hanya Tagihan & Bayar + Akun Saya |

> **Penting:** Segera ubah password default melalui menu **Akun Saya → Ganti Password Sendiri** dan hapus data dummy sebelum digunakan operasional.

## Build Aplikasi Desktop Linux

```bash
chmod +x scripts/build-linux.sh
./scripts/build-linux.sh
```

## Rilis Otomatis via GitHub Actions

```bash
git tag v1.0.0
git push origin v1.0.0
```
