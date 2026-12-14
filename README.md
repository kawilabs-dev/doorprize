# Aplikasi Undian Doorprize Natal 2026 (Golden Ticket)

Aplikasi web statis untuk undian **Doorprize Natal** yang dirancang khusus untuk ditampilkan di **layar LCD proyektor**. Mengadopsi visualisasi **Golden Ticket** (*Winner Dispenser* + kartu emas metalik + animasi GSAP & konfetti), mendukung impor database peserta dari **Excel / CSV**, serta di-bundle menjadi **1 file HTML tunggal (`dist/index.html`)** yang bisa langsung dibuka di browser **tanpa web server** dan tanpa koneksi internet.

---

## Fitur Utama

- **Setup Wizard & Export/Import Konfigurasi (`.json`)**: Saat pertama kali dibuka atau setelah *Reset Data*, wizard akan memandu Anda untuk **Import Konfigurasi** yang sudah ada (lalu langsung ke impor data peserta/kosong) atau **Buat Baru** langkah demi langkah, lengkap dengan fitur export konfigurasi.
- **Tampilan Panggung LCD Bersih (*Stage Mode*)**: Fokus pada mesin *Winner Dispenser*, kartu *Golden Ticket* metalik emas, dan kontrol cepat di bagian bawah. Seluruh pengelolaan data disembunyikan dalam *Panel Data* (*slide-over drawer*).
- **Undian 1 atau Banyak Nama Sekaligus + Batas Hadiah**: Input jumlah pemenang (`1`, `3`, `5`, `10`, atau angka bebas) dengan pembatasan otomatis agar jumlah nama yang diundi tidak melebihi total doorprize yang tersedia.
- **Kontrol Operasional Cepat di Layar Utama**:
  - Tombol **Kembalikan** langsung di pojok kanan atas setiap kartu *Golden Ticket* bila pemenang tidak hadir di lokasi (kuota hadiah & peserta otomatis kembali untuk diundi ulang).
  - Klik **Sisa** di header untuk membuka popover ringkas **Daftar Peserta** (tambah manual, paste, import Excel/CSV, atau hapus peserta tanpa menutupi layar).
  - Klik **Hadiah** di header untuk membuka popover ringkas pengaturan alokasi total hadiah tanpa masuk ke pengaturan.
  - Klik **Menang** di header untuk membuka popover ringkas daftar pemenang (cari nama, kembalikan satuan/massal, atau export Excel/CSV).
  - Seluruh popover layar utama di atas tidak menutupi panggung dan tidak menampilkan informasi **Daftar Undangan** sama sekali; fitur **Daftar Undangan** hanya tersedia di dalam tombol **Pengaturan**.
- **Daftar Undangan dengan Kuota**: Tab **Undangan** memungkinkan panitia menandai/menambahkan tamu undangan (mis. Kepala Desa, Camat) dengan kuota terjamin (mis. `5` dari `30` hadiah). Setelah kuota undangan habis, undian berikutnya berjalan acak merata untuk seluruh peserta yang tersisa.
- **Multi-Select di Tab Peserta, Undangan & Pemenang**: Pilih banyak nama sekaligus untuk menghapus peserta, memasukkan ke Daftar Undangan, atau mengembalikan beberapa pemenang ke daftar undian.
- **Mulai Ulang vs Reset Data**: Tersedia tombol **Mulai Ulang Undian** (mengembalikan semua pemenang ke daftar peserta tanpa menghapus peserta/konfigurasi) dan tombol **Reset Semua Data** (menghapus bersih semua data lalu membuka Setup Wizard).
- **Auto-Remove Pemenang**: Nama yang sudah menang otomatis dikeluarkan dari daftar peserta aktif pada undian berikutnya.
- **Import & Export Excel / CSV**:
  - Mendukung `.xlsx`, `.xls`, dan `.csv` dengan deteksi kolom otomatis (*auto-detect header*).
  - Tersedia 3 tombol **Download Template** (*Nama Saja*, *Nama + Asal*, dan *Lengkap*) serta file template siap pakai di folder `templates/`.
  - Riwayat pemenang dapat diekspor ke `.xlsx` maupun `.csv`.
- **100% Offline (`file://`)**: Seluruh state disimpan otomatis di `localStorage` browser (`doorprize_natal_2026_state_v1`), efek suara menggunakan Web Audio API sintetis, dan seluruh library ter-inline dalam `dist/index.html`.
- **2 Pilihan Tema**: *Natal Emerald & Gold* (dengan efek salju lembut opsional) dan *Playdrawr Classic*.

---

## Persiapan & Instalasi

### 1. Setup Node.js

Aplikasi ini dibangun menggunakan Vite + React + TypeScript sehingga memerlukan **Node.js (LTS)** untuk proses instalasi dependensi dan bundling.

- **Opsi A — Melalui `winget` (Windows PowerShell / Terminal):**
  ```powershell
  winget install --id OpenJS.NodeJS.LTS -e
  ```
- **Opsi B — Installer Resmi:**
  Unduh dan pasang **Node.js LTS** dari [nodejs.org](https://nodejs.org/).

Setelah selesai, tutup lalu buka kembali terminal dan pastikan Node.js sudah terdeteksi:

```powershell
node -v
npm -v
```

> **Catatan Windows PowerShell:** Jika muncul error `npm.ps1 cannot be loaded because running scripts is disabled on this system`, gunakan `npm.cmd` (dan `npx.cmd`) sebagai pengganti `npm`:
> ```powershell
> npm.cmd -v
> ```

---

### 2. Install Dependency

Masuk ke folder proyek lalu instal seluruh paket yang dibutuhkan:

```powershell
cd "d:\Gereja\Natal 2026\doorprize"
npm install
```
*(Atau gunakan `npm.cmd install` jika PowerShell memblokir skrip `.ps1`.)*

---

### 3. Build Aplikasi (Single-File Static HTML)

Untuk memvalidasi TypeScript dan menghasilkan satu file HTML offline yang siap dibawa ke lokasi acara:

```powershell
npm run build
```
*(Atau `npm.cmd run build`)*

Perintah ini akan menjalankan `tsc --noEmit && vite build` dan menghasilkan file tunggal:

```text
dist/index.html
```

---

### 4. Perintah Lainnya (Development & Testing)

- **Menjalankan mode development (live reload):**
  ```powershell
  npm run dev
  ```
- **Menjalankan unit test (`vitest`):**
  ```powershell
  npm test
  ```

---

## Cara Menggunakan Tanpa Web Server

1. Buka file `dist/index.html` langsung dengan **Google Chrome** atau **Microsoft Edge** (cukup *double-click* file tersebut — URL akan diawali `file:///`).
2. Klik tombol **Panel Data** di pojok kanan atas:
   - Klik **Download Template** untuk melihat contoh format Excel, atau unggah file `.xlsx` / `.xls` / `.csv` peserta Anda lalu klik **Ganti Daftar Peserta**.
3. Tutup panel, lalu tekan tombol **`F`** (atau ikon Fullscreen) untuk tampilan layar penuh di proyektor LCD.
4. Masukkan **Jumlah** pemenang yang akan dikeluarkan, kemudian klik **UNDI DOORPRIZE** atau tekan **`Space`** / **`Enter`**.

### Format Kolom Excel / CSV yang Didukung

File contoh siap pakai tersedia di folder `templates/` (`template-nama-saja.xlsx` dan `template-nama-asal.xlsx`) serta dapat diunduh langsung dari dalam aplikasi. Aplikasi mendeteksi header kolom secara otomatis (tidak peka huruf besar/kecil):

| Kolom | Sifat | Contoh Nama Header yang Dikenali |
| :--- | :--- | :--- |
| **Nama** | Wajib | `Nama`, `Nama Lengkap`, `Peserta`, `Name`, `Jemaat` |
| **No / ID** | Opsional | `No`, `No Undian`, `Nomor`, `ID`, `Kode`, `Kupon`, `Ticket` |
| **Asal / Kelompok** | Opsional | `Asal`, `Kelompok`, `Wilayah`, `Komisi`, `Sektor`, `Komsel`, `Divisi`, `Kategori` |

Jika file hanya berisi **1 kolom (Nama saja)** atau **2 kolom (Nama + Asal)** baik dengan header maupun tanpa header, aplikasi memproses seluruh baris dengan benar dan menyediakan pratinjau pemetaan kolom sebelum impor.

---

## Otomasi CI/CD (GitHub Actions)

Proyek ini memiliki dua workflow otomatis di `.github/workflows/`:

1. **[ci.yml](.github/workflows/ci.yml)** — Berjalan otomatis setiap ada `push` atau `pull_request` ke branch `master` / `main`:
   - Menjalankan `npm ci`, `npm test` (`vitest run`), dan `npm run build` (`tsc --noEmit && vite build`).
   - Memastikan `dist/index.html` berhasil ter-generate dan mengunggahnya sebagai artifact workflow (`doorprize-singlefile-html`).
2. **[release.yml](.github/workflows/release.yml)** — Berjalan otomatis ketika Anda membuat/mempublikasikan **GitHub Release** baru (`release: published`):
   - Menjalankan `npm test` dan `npm run build`.
   - Otomatis melampirkan file hasil build `index.html` (`dist/index.html`) ke asset **GitHub Release** tersebut.

---

## Struktur Proyek

```text
doorprize/
├── .github/workflows/
│   ├── ci.yml                      # CI otomatis test & build + upload artifact
│   └── release.yml                 # Otomatis build & attach index.html ke Release
├── dist/
│   └── index.html                  # Hasil build 1 file HTML statis offline
├── templates/
│   ├── template-nama-saja.xlsx     # Template Excel kolom Nama saja
│   └── template-nama-asal.xlsx     # Template Excel kolom Nama + Asal
├── src/
│   ├── components/
│   │   ├── DrawControls.tsx        # Kontrol jumlah undian, batas hadiah, & tombol Undi
│   │   ├── DrawStage.tsx           # Orkestrasi animasi GSAP, grid tiket, & konfetti
│   │   ├── GoldenTicketCard.tsx    # Kartu Golden Ticket metalik emas
│   │   ├── OperatorDrawer.tsx      # Panel tersembunyi (Peserta, Khusus, Pemenang, Pengaturan)
│   │   ├── SetupWizard.tsx         # Wizard setup awal & import/export konfigurasi JSON
│   │   ├── SpreadsheetImportBox.tsx# Komponen upload Excel/CSV + 3 template + preview mapping
│   │   ├── StageHeader.tsx         # Header acara, sisa peserta/hadiah, Fullscreen & Sound
│   │   └── WinnerDispenser.tsx     # Mesin dispenser tiket dengan LED indikator
│   ├── types/
│   │   └── doorprize.ts            # Definisi tipe TypeScript
│   ├── utils/
│   │   ├── __tests__/              # Unit test Vitest (excelParser & randomDraw)
│   │   ├── excelParser.ts          # Parser/exporter Excel/CSV & konfigurasi JSON
│   │   ├── randomDraw.ts           # Pengacakan adil + algoritma kuota Daftar Khusus
│   │   ├── soundEffects.ts         # Synthesizer efek suara offline (Web Audio API)
│   │   └── storage.ts              # Persistensi localStorage yang aman
│   ├── App.tsx                     # State utama aplikasi, shortcut keyboard, & wizard
│   ├── index.css                   # Styling Tailwind v4 & efek shimmer/salju
│   └── main.tsx                    # Entry point React
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts                  # Konfigurasi Vite + vite-plugin-singlefile
```
