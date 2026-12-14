import { useRef, useState } from 'react';
import { Image as ImageIcon, Palette, Trash2, Upload } from 'lucide-react';
import type { AppSettings, LogoPreset } from '../types/doorprize';
import { processUploadedImage } from '../utils/imageHelper';
import { THEME_PRESETS } from '../utils/theme';
import { ChristmasLogo } from './ChristmasLogo';

interface ThemeAppearanceEditorProps {
  settings: AppSettings;
  onChange: (patch: Partial<AppSettings>) => void;
}

const LOGO_OPTIONS: { id: Exclude<LogoPreset, 'custom'>; label: string }[] = [
  { id: 'star', label: 'Bintang' },
  { id: 'tree', label: 'Pohon' },
  { id: 'gift', label: 'Kado' },
  { id: 'bell', label: 'Lonceng' },
  { id: 'snowflake', label: 'Salju' },
];

export function ThemeAppearanceEditor({ settings, onChange }: ThemeAppearanceEditorProps) {
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const bgInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleLogoUpload = async (file: File) => {
    setUploadError(null);
    try {
      const dataUrl = await processUploadedImage(file, {
        maxDimension: 256,
        mimeType: 'image/png',
      });
      onChange({
        logoPreset: 'custom',
        customLogoDataUrl: dataUrl,
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal memuat file logo.');
    }
  };

  const handleBgUpload = async (file: File) => {
    setUploadError(null);
    try {
      const dataUrl = await processUploadedImage(file, {
        maxDimension: 1920,
        mimeType: 'image/jpeg',
        quality: 0.84,
      });
      onChange({ backgroundImageDataUrl: dataUrl });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal memuat gambar latar.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Warna Tema Natal */}
      <div className="space-y-2.5 rounded-2xl border border-white/10 bg-slate-900 p-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
          <Palette className="h-4 w-4 text-amber-300" />
          <span>Warna Tema Dasar</span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {THEME_PRESETS.map((preset) => {
            const active = settings.theme === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange({ theme: preset.id })}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                  active
                    ? 'border-amber-400 bg-amber-400/10 text-white'
                    : 'border-white/10 bg-slate-950/70 text-slate-300 hover:border-white/25'
                }`}
              >
                <span
                  className="h-6 w-6 shrink-0 rounded-lg border border-white/25 shadow-inner"
                  style={{ backgroundColor: preset.swatch }}
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold">{preset.label}</div>
                  <div className="truncate text-[10px] opacity-70">{preset.description}</div>
                </div>
              </button>
            );
          })}

          {/* Custom Color Picker */}
          <label
            className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
              settings.theme === 'custom'
                ? 'border-amber-400 bg-amber-400/10 text-white'
                : 'border-white/10 bg-slate-950/70 text-slate-300 hover:border-white/25'
            }`}
          >
            <input
              type="color"
              value={settings.customThemeColor}
              onChange={(e) =>
                onChange({
                  theme: 'custom',
                  customThemeColor: e.target.value,
                })
              }
              className="h-6 w-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
              aria-label="Pilih warna tema kustom"
            />
            <div className="min-w-0">
              <div className="truncate text-xs font-bold">Warna Lain</div>
              <div className="truncate font-mono text-[10px] uppercase opacity-70">
                {settings.customThemeColor}
              </div>
            </div>
          </label>
        </div>
      </div>

      {/* Logo Natal & Upload PNG */}
      <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-200">Logo Pojok Kiri Atas</span>
          <div className="flex items-center gap-1.5">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleLogoUpload(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/10 px-2.5 py-1 text-[11px] font-bold text-amber-300 transition hover:bg-amber-400/20"
            >
              <Upload className="h-3 w-3" />
              <span>Upload Logo PNG</span>
            </button>
            {settings.customLogoDataUrl && (
              <button
                type="button"
                onClick={() =>
                  onChange({
                    customLogoDataUrl: null,
                    logoPreset: settings.logoPreset === 'custom' ? 'star' : settings.logoPreset,
                  })
                }
                className="rounded-lg border border-red-500/30 p-1 text-red-400 hover:bg-red-500/10"
                title="Hapus logo PNG"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {LOGO_OPTIONS.map((item) => {
            const active = settings.logoPreset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange({ logoPreset: item.id })}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 text-[11px] font-semibold transition ${
                  active
                    ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                    : 'border-white/10 bg-slate-950/70 text-slate-300 hover:border-white/25'
                }`}
              >
                <ChristmasLogo preset={item.id} customLogoDataUrl={null} className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {settings.customLogoDataUrl && (
            <button
              type="button"
              onClick={() => onChange({ logoPreset: 'custom' })}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2 text-[11px] font-semibold transition ${
                settings.logoPreset === 'custom'
                  ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                  : 'border-white/10 bg-slate-950/70 text-slate-300 hover:border-white/25'
              }`}
            >
              <img
                src={settings.customLogoDataUrl}
                alt="Custom PNG"
                className="h-6 w-6 rounded object-contain"
              />
              <span>PNG</span>
            </button>
          )}
        </div>
      </div>

      {/* Background Gambar & Opacity/Blur/Overlay */}
      <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
            <ImageIcon className="h-4 w-4 text-emerald-300" />
            <span>Gambar Latar Panggung Utama</span>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              ref={bgInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleBgUpload(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => bgInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-300 transition hover:bg-emerald-500/20"
            >
              <Upload className="h-3 w-3" />
              <span>{settings.backgroundImageDataUrl ? 'Ganti Gambar' : 'Pilih Gambar'}</span>
            </button>
            {settings.backgroundImageDataUrl && (
              <button
                type="button"
                onClick={() => onChange({ backgroundImageDataUrl: null })}
                className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2 py-1 text-[11px] font-semibold text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-3 w-3" />
                <span>Hapus</span>
              </button>
            )}
          </div>
        </div>

        {settings.backgroundImageDataUrl ? (
          <div className="space-y-3 pt-1">
            <div className="relative h-24 overflow-hidden rounded-xl border border-white/15 bg-black/50">
              <div
                className="absolute inset-0 bg-center bg-no-repeat"
                style={{
                  backgroundImage: `url(${settings.backgroundImageDataUrl})`,
                  backgroundSize: settings.backgroundSize,
                  opacity: settings.backgroundOpacity / 100,
                  filter:
                    settings.backgroundBlur > 0 ? `blur(${settings.backgroundBlur}px)` : undefined,
                }}
              />
              <div
                className="absolute inset-0 bg-black"
                style={{ opacity: settings.backgroundOverlayOpacity / 100 }}
              />
              <div className="relative z-10 flex h-full items-center justify-center text-xs font-bold text-white/90">
                Pratinjau di Belakang &ldquo;Siap Mengundi&rdquo;
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex justify-between text-[11px] text-slate-300">
                  <span>Opacity Gambar</span>
                  <span className="font-bold text-amber-300">{settings.backgroundOpacity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.backgroundOpacity}
                  onChange={(e) => onChange({ backgroundOpacity: Number(e.target.value) })}
                  className="w-full accent-amber-400"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px] text-slate-300">
                  <span>Lapisan Gelap (Kontras)</span>
                  <span className="font-bold text-amber-300">
                    {settings.backgroundOverlayOpacity}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={85}
                  value={settings.backgroundOverlayOpacity}
                  onChange={(e) =>
                    onChange({ backgroundOverlayOpacity: Number(e.target.value) })
                  }
                  className="w-full accent-amber-400"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px] text-slate-300">
                  <span>Blur Latar</span>
                  <span className="font-bold text-amber-300">{settings.backgroundBlur}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={settings.backgroundBlur}
                  onChange={(e) => onChange({ backgroundBlur: Number(e.target.value) })}
                  className="w-full accent-amber-400"
                />
              </div>

              <div>
                <div className="mb-1 text-[11px] text-slate-300">Penyesuaian Ukuran</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChange({ backgroundSize: 'cover' })}
                    className={`rounded-lg border py-1 text-[11px] font-bold ${
                      settings.backgroundSize === 'cover'
                        ? 'border-amber-400 bg-amber-400/20 text-amber-300'
                        : 'border-white/15 bg-slate-950 text-slate-300'
                    }`}
                  >
                    Penuh (Cover)
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ backgroundSize: 'contain' })}
                    className={`rounded-lg border py-1 text-[11px] font-bold ${
                      settings.backgroundSize === 'contain'
                        ? 'border-amber-400 bg-amber-400/20 text-amber-300'
                        : 'border-white/15 bg-slate-950 text-slate-300'
                    }`}
                  >
                    Utuh (Contain)
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-slate-400">
            Opsional: pilih foto/banner Natal sebagai gambar latar di belakang teks panggung
            (&ldquo;Siap Mengundi&rdquo;) dengan pengaturan opacity, blur, dan kontras.
          </p>
        )}

        {uploadError && (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs text-red-300">
            {uploadError}
          </div>
        )}
      </div>
    </div>
  );
}
