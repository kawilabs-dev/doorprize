import type { AppSettings, AppTheme } from '../types/doorprize';

export interface ThemePresetMeta {
  id: AppTheme;
  label: string;
  description: string;
  swatch: string;
  background: string;
  isLight: boolean;
}

export const THEME_PRESETS: ThemePresetMeta[] = [
  {
    id: 'christmas-gold',
    label: 'Hijau Natal',
    description: 'Emerald & emas',
    swatch: '#0f4c35',
    background: 'radial-gradient(ellipse at top, #12593e 0%, #082e20 55%, #041710 100%)',
    isLight: false,
  },
  {
    id: 'christmas-red',
    label: 'Merah Natal',
    description: 'Merah maroon & emas',
    swatch: '#7f1d1d',
    background: 'radial-gradient(ellipse at top, #8c1722 0%, #4b0910 55%, #220306 100%)',
    isLight: false,
  },
  {
    id: 'christmas-brown',
    label: 'Coklat Natal',
    description: 'Coklat hangat & emas',
    swatch: '#4a2c1d',
    background: 'radial-gradient(ellipse at top, #633a25 0%, #341c11 55%, #170c07 100%)',
    isLight: false,
  },
  {
    id: 'christmas-black',
    label: 'Hitam Elegan',
    description: 'Hitam pekat & emas',
    swatch: '#141416',
    background: 'radial-gradient(ellipse at top, #27272a 0%, #111114 55%, #050507 100%)',
    isLight: false,
  },
  {
    id: 'playdrawr-classic',
    label: 'Krem Klasik',
    description: 'Terang krem & lime',
    swatch: '#f8f7f2',
    background: '#f8f7f2',
    isLight: true,
  },
];

function parseHexColor(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const normalized =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return { r: 18, g: 89, b: 62 };
  }

  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16),
  };
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
  );
}

function adjustBrightness(hex: string, factor: number): string {
  const { r, g, b } = parseHexColor(hex);
  if (factor >= 0) {
    return toHex(r + (255 - r) * factor, g + (255 - g) * factor, b + (255 - b) * factor);
  }
  const scale = 1 + factor;
  return toHex(r * scale, g * scale, b * scale);
}

export function isLightHexColor(hex: string): boolean {
  const { r, g, b } = parseHexColor(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.68;
}

export interface ResolvedTheme {
  background: string;
  isLight: boolean;
  isClassic: boolean;
}

export function resolveTheme(settings: Pick<AppSettings, 'theme' | 'customThemeColor'>): ResolvedTheme {
  if (settings.theme === 'custom') {
    const base = settings.customThemeColor || '#12593e';
    const top = adjustBrightness(base, 0.14);
    const bottom = adjustBrightness(base, -0.58);
    return {
      background: `radial-gradient(ellipse at top, ${top} 0%, ${base} 55%, ${bottom} 100%)`,
      isLight: isLightHexColor(base),
      isClassic: isLightHexColor(base),
    };
  }

  const preset = THEME_PRESETS.find((item) => item.id === settings.theme) ?? THEME_PRESETS[0];
  return {
    background: preset.background,
    isLight: preset.isLight,
    isClassic: preset.id === 'playdrawr-classic',
  };
}
