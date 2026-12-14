# AGENTS.md

Panduan kolaborasi untuk AI coding agent (**OpenCode**, **Antigravity**, dan agent kompatibel `AGENTS.md` lainnya) yang bekerja pada proyek **Doorprize Natal 2026 (Golden Ticket)**.

---

## 1. Gambaran Umum Proyek

Aplikasi ini adalah web app undian doorprize untuk layar LCD proyektor yang terinspirasi dari visualisasi **Golden Ticket** (`playdrawr.co.uk/spin#ticket`).

Target deploy utama adalah **1 file HTML statis mandiri (`dist/index.html`)** yang dibuka langsung melalui protokol **`file://`** di browser desktop (Chrome/Edge) **tanpa web server dan tanpa koneksi internet**.

---

## 2. Tech Stack

- **Framework UI**: React 19 + TypeScript (`strict: true`)
- **Bundler**: Vite 6 + `vite-plugin-singlefile` (`base: './'`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) + CSS utilitas di `src/index.css`
- **Animasi & Efek**: GSAP 3 (`gsap`) + `canvas-confetti`
- **Spreadsheet**: SheetJS (`xlsx`) untuk import `.xlsx`/`.xls`/`.csv` dan export `.xlsx`/`.csv`
- **Ikon**: `lucide-react`
- **Testing**: Vitest (`vitest run`)

---

## 3. Peta Struktur Kode

| Path | Tanggung Jawab |
| :--- | :--- |
| `src/App.tsx` | State utama (`participants`, `specialParticipantIds`, `winners`, `round`, `settings`, `setupCompleted`), alur undian berjadwal, shortcut keyboard (`Space`/`Enter`/`F`), dan efek salju. |
| `src/types/doorprize.ts` | Kontrak tipe data: `Participant`, `WinnerRecord`, `ColumnMapping`, `ParsedSpreadsheet`, `AppTheme`, `AppSettings`, `ExportedConfig`. |
| `src/utils/excelParser.ts` | Parsing spreadsheet via `XLSX.read`, auto-detect header (`Nama`, `Nama + Asal`, `Lengkap`), 3 template `.xlsx`, export pemenang `.xlsx`/`.csv`, serta export/import konfigurasi `.json`. |
| `src/utils/randomDraw.ts` | Pengacakan adil (*unbiased*) memakai `crypto.getRandomValues` (`cryptoRandomInt`, `drawRandomWinners`, `drawWinnersWithSpecialQuota`, `shuffleParticipants`). |
| `src/utils/soundEffects.ts` | Efek suara mesin & fanfare berbasis Web Audio API (offline, tanpa file `.mp3`/`.wav`). |
| `src/utils/storage.ts` | Wrapper `localStorage` dengan `try/catch` + `DEFAULT_SETTINGS` dan `SAMPLE_PARTICIPANTS`. |
| `src/components/StageHeader.tsx` | Header LCD (logo Natal/PNG, judul acara, pill `Sisa`, `Menang`, `Hadiah` dengan popover tertambat, tombol sound, fullscreen, dan Pengaturan). |
| `src/components/StagePopups.tsx` | Popover operasional ringkas di bawah pill header: `QuickParticipantsPopover` (tambah/import peserta), `PrizeAllocationPopover` (alokasi total hadiah), dan `QuickWinnersPopover` (kelola/kembalikan pemenang). Semua popover ini **dilarang** menampilkan info Daftar Undangan. |
| `src/components/DrawStage.tsx` | Stage utama: timeline GSAP untuk getar mesin + kemunculan serentak kartu Golden Ticket + semburan konfetti + aksi kembalikan pemenang. |
| `src/components/WinnerDispenser.tsx` | Mesin dispenser tiket dengan slot ticker pengocokan dan indikator LED. |
| `src/components/GoldenTicketCard.tsx` | Kartu Golden Ticket metalik emas dengan ukuran adaptif + tombol cepat kembalikan jika pemenang tidak hadir. |
| `src/components/DrawControls.tsx` | Input jumlah nama (terbatasi oleh sisa hadiah), preset cepat (`1/3/5/10`), dan tombol **UNDI DOORPRIZE**. |
| `src/components/OperatorDrawer.tsx` | Panel operator tersembunyi dengan tab **Peserta**, **Undangan**, **Pemenang**, dan **Pengaturan** (multi-select, mulai ulang vs reset). |
| `src/components/SetupWizard.tsx` | Wizard setup awal (pilih *Import Konfigurasi `.json`* atau *Buat Baru* step-by-step -> impor peserta/kosong). |
| `src/components/SpreadsheetImportBox.tsx` | Komponen bersama upload Excel/CSV, 3 tombol download template, mapping kolom, dan pratinjau data. |
| `.github/workflows/ci.yml` | GitHub Actions CI untuk menjalankan unit test, type-check, build, dan upload artifact `dist/index.html`. |
| `.github/workflows/release.yml` | GitHub Actions Release untuk membangun dan melampirkan `dist/index.html` otomatis saat Release dipublikasikan. |

---

## 4. Aturan Arsitektur & Invarian Wajib

Setiap perubahan kode oleh AI agent **wajib** menjaga prinsip berikut:

1. **Pertahankan Kompatibilitas `file://` (Zero Webserver & Offline)**
   - **JANGAN** menambahkan `fetch()` ke file lokal, dynamic route berbasis `history.pushState`, Web Worker eksternal, atau referensi `<link>`/`<script>` CDN eksternal yang wajib untuk fungsi utama.
   - **JANGAN** menghapus `viteSingleFile()`, `base: './'`, `assetsInlineLimit: 100000000`, atau `cssCodeSplit: false` dari `vite.config.ts`.
   - Jika menambah aset visual atau suara baru, pastikan ter-inline (SVG/CSS/Web Audio API) atau ter-bundle oleh Vite.

2. **Pisahkan Stage Audiens (LCD) dan Panel Operator**
   - Layar utama (`StageHeader`, `DrawStage`, `DrawControls`) harus tetap bersih, kontras tinggi, dan mudah dibaca dari jarak jauh di proyektor.
   - Kontrol administratif (upload Excel/CSV, mapping kolom, daftar lengkap peserta, undo/kembalikan pemenang, export hasil, ganti tema) **harus** ditempatkan di dalam `OperatorDrawer.tsx`.

3. **Integritas Pengundian & Daftar Undangan**
   - Pemilihan pemenang **wajib** melalui `drawWinnersWithSpecialQuota` / `drawRandomWinners` di `src/utils/randomDraw.ts` (berbasis `crypto.getRandomValues`), bukan `Math.random()` langsung.
   - Jangan pernah menampilkan indikator **Daftar Undangan / VIP** di stage audiens (`GoldenTicketCard.tsx`, `DrawStage.tsx`), popup operasional layar utama (`StagePopups.tsx`), maupun file export pemenang (`excelParser.ts`); label tersebut hanya boleh muncul di dalam `OperatorDrawer.tsx` (Pengaturan) dan `SetupWizard.tsx`.
   - Pastikan mekanisme *auto-remove* (`settings.autoRemoveWinner`) tetap mengeluarkan pemenang dari daftar peserta aktif segera setelah hasil muncul, dan `handleRestoreWinners` / `handleRestartDraw` di `App.tsx` tetap idempoten (tidak membuat duplikat peserta).
   - Pastikan batas jumlah hadiah (`settings.totalPrizeLimit`) dipatuhi di `DrawControls.tsx` dan `App.tsx`.

4. **Keamanan Browser Storage & Timer**
   - Akses `localStorage` wajib dibungkus `try/catch` (beberapa konfigurasi browser membatasi storage pada `file://`).
   - Pastikan timer animasi undian dan tween GSAP dibersihkan pada unmount/reset (`clearActiveTimers` dan cleanup `useEffect`).

5. **Bahasa & UI Copy**
   - Antarmuka pengguna menggunakan **Bahasa Indonesia** yang natural dan ringkas untuk panitia & jemaat acara Natal.

---

## 5. Panduan Lingkungan Windows & Perintah

Lingkungan utama proyek ini adalah **Windows (PowerShell)**:

- **Perhatian PowerShell ExecutionPolicy**: Bila `npm` atau `npx` gagal karena `npm.ps1 cannot be loaded`, gunakan **`npm.cmd`** dan **`npx.cmd`**.
- **Perintah utama:**
  - Jalankan unit test:
    ```powershell
    npm.cmd test
    ```
  - Type check saja:
    ```powershell
    npx.cmd tsc --noEmit
    ```
  - Build produksi single-file (`dist/index.html`):
    ```powershell
    npm.cmd run build
    ```
  - Preview/dev server lokal (hanya untuk pengembangan):
    ```powershell
    npm.cmd run dev
    ```

---

## 6. Checklist Kolaborasi & Definition of Done

Sebelum menyatakan tugas selesai setelah mengubah kode:

1. **Tambah / perbarui unit test** di `src/utils/__tests__/` bila mengubah logika di `excelParser.ts` atau `randomDraw.ts`.
2. **Jalankan `npm.cmd test`** dan pastikan seluruh test lulus (`0` failed).
3. **Jalankan `npm.cmd run build`** dan pastikan `tsc --noEmit` bersih serta `dist/index.html` berhasil ter-generate sebagai satu file tunggal.
4. **Verifikasi rendering `file://`** (jika mengubah UI/bundling): uji buka `dist/index.html` via `file://` (mis. headless Chrome `--dump-dom` atau browser lokal) untuk memastikan tidak ada runtime error yang menyebabkan layar kosong.

---

## 7. Panduan Ekstensi (Contoh: Menambah Visualisasi Baru)

Jika ke depan ingin menambahkan mode visualisasi lain dari referensi Playdrawr (mis. *Spin the Wheel*, *Raffle Drum*, atau *Draw Balls*):
- Tambahkan tipe mode pada `src/types/doorprize.ts` (mis. `drawMode: 'golden-ticket' | 'spin-wheel'`).
- Buat komponen stage terpisah (sejajar dengan `DrawStage.tsx`) dengan kontrak props yang seragam (`currentWinners`, `isDrawing`, `rollingText`, `theme`, `revealKey`).
- Biarkan `randomDraw.ts`, `excelParser.ts`, dan `OperatorDrawer.tsx` tetap menjadi sumber data tunggal agar aturan auto-remove, multi-draw, dan export Excel tetap konsisten di semua mode.
