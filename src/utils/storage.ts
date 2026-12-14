import type { AppSettings, AppTheme, LogoPreset, Participant, WinnerRecord } from '../types/doorprize';

const STORAGE_KEY = 'doorprize_natal_2026_state_v1';

const VALID_THEMES: AppTheme[] = [
  'christmas-gold',
  'christmas-red',
  'christmas-brown',
  'christmas-black',
  'playdrawr-classic',
  'custom',
];

const VALID_LOGOS: LogoPreset[] = ['star', 'tree', 'gift', 'bell', 'snowflake', 'custom'];

export const DEFAULT_SETTINGS: AppSettings = {
  eventTitle: 'Doorprize Natal 2026',
  eventSubtitle: 'Sukacita Natal Bersama',
  theme: 'christmas-gold',
  customThemeColor: '#12593e',
  logoPreset: 'star',
  customLogoDataUrl: null,
  backgroundImageDataUrl: null,
  backgroundOpacity: 35,
  backgroundBlur: 0,
  backgroundOverlayOpacity: 35,
  backgroundSize: 'cover',
  soundEnabled: true,
  snowEnabled: true,
  autoRemoveWinner: true,
  totalPrizeLimit: null,
  specialQuota: 0,
};

export const SAMPLE_PARTICIPANTS: Participant[] = [
  { id: 'sample-1', ticketNo: '001', name: 'Andreas Wijaya', group: 'Wilayah Betlehem' },
  { id: 'sample-2', ticketNo: '002', name: 'Beatrice Santoso', group: 'Komisi Pemuda' },
  { id: 'sample-3', ticketNo: '003', name: 'Christian Halim', group: 'Wilayah Nazaret' },
  { id: 'sample-4', ticketNo: '004', name: 'Debora Kusuma', group: 'Paduan Suara' },
  { id: 'sample-5', ticketNo: '005', name: 'Emmanuel Putra', group: 'Wilayah Yerusalem' },
  { id: 'sample-6', ticketNo: '006', name: 'Felicia Tanuwijaya', group: 'Komisi Remaja' },
  { id: 'sample-7', ticketNo: '007', name: 'Gabriel Gunawan', group: 'Wilayah Galilea' },
  { id: 'sample-8', ticketNo: '008', name: 'Hannah Kurniawan', group: 'Sekolah Minggu' },
];

export interface PersistedState {
  participants: Participant[];
  specialParticipantIds: string[];
  winners: WinnerRecord[];
  round: number;
  settings: AppSettings;
  setupCompleted: boolean;
}

export function sanitizeSettings(raw: Partial<AppSettings> | undefined): AppSettings {
  const source = raw ?? {};
  const totalPrizeLimit =
    typeof source.totalPrizeLimit === 'number' && source.totalPrizeLimit > 0
      ? Math.floor(source.totalPrizeLimit)
      : null;

  const rawSpecialQuota =
    typeof source.specialQuota === 'number' && source.specialQuota >= 0
      ? Math.floor(source.specialQuota)
      : 0;

  const specialQuota =
    totalPrizeLimit !== null ? Math.min(rawSpecialQuota, totalPrizeLimit) : rawSpecialQuota;

  const clampPercent = (val: unknown, fallback: number, max = 100) =>
    typeof val === 'number' && !Number.isNaN(val)
      ? Math.max(0, Math.min(max, Math.round(val)))
      : fallback;

  return {
    eventTitle:
      typeof source.eventTitle === 'string' && source.eventTitle.trim()
        ? source.eventTitle.trim()
        : DEFAULT_SETTINGS.eventTitle,
    eventSubtitle:
      typeof source.eventSubtitle === 'string'
        ? source.eventSubtitle.trim()
        : DEFAULT_SETTINGS.eventSubtitle,
    theme:
      source.theme && VALID_THEMES.includes(source.theme) ? source.theme : DEFAULT_SETTINGS.theme,
    customThemeColor:
      typeof source.customThemeColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(source.customThemeColor)
        ? source.customThemeColor
        : DEFAULT_SETTINGS.customThemeColor,
    logoPreset:
      source.logoPreset && VALID_LOGOS.includes(source.logoPreset)
        ? source.logoPreset
        : DEFAULT_SETTINGS.logoPreset,
    customLogoDataUrl:
      typeof source.customLogoDataUrl === 'string' ? source.customLogoDataUrl : null,
    backgroundImageDataUrl:
      typeof source.backgroundImageDataUrl === 'string' ? source.backgroundImageDataUrl : null,
    backgroundOpacity: clampPercent(source.backgroundOpacity, DEFAULT_SETTINGS.backgroundOpacity),
    backgroundBlur: clampPercent(source.backgroundBlur, DEFAULT_SETTINGS.backgroundBlur, 24),
    backgroundOverlayOpacity: clampPercent(
      source.backgroundOverlayOpacity,
      DEFAULT_SETTINGS.backgroundOverlayOpacity,
      85,
    ),
    backgroundSize: source.backgroundSize === 'contain' ? 'contain' : 'cover',
    soundEnabled:
      typeof source.soundEnabled === 'boolean'
        ? source.soundEnabled
        : DEFAULT_SETTINGS.soundEnabled,
    snowEnabled:
      typeof source.snowEnabled === 'boolean' ? source.snowEnabled : DEFAULT_SETTINGS.snowEnabled,
    autoRemoveWinner:
      typeof source.autoRemoveWinner === 'boolean'
        ? source.autoRemoveWinner
        : DEFAULT_SETTINGS.autoRemoveWinner,
    totalPrizeLimit,
    specialQuota,
  };
}

export function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        participants: [],
        specialParticipantIds: [],
        winners: [],
        round: 1,
        settings: DEFAULT_SETTINGS,
        setupCompleted: false,
      };
    }

    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      participants: Array.isArray(parsed.participants) ? parsed.participants : [],
      specialParticipantIds: Array.isArray(parsed.specialParticipantIds)
        ? parsed.specialParticipantIds
        : [],
      winners: Array.isArray(parsed.winners) ? parsed.winners : [],
      round: typeof parsed.round === 'number' && parsed.round >= 1 ? parsed.round : 1,
      settings: sanitizeSettings(parsed.settings),
      setupCompleted: typeof parsed.setupCompleted === 'boolean' ? parsed.setupCompleted : true,
    };
  } catch {
    return {
      participants: [],
      specialParticipantIds: [],
      winners: [],
      round: 1,
      settings: DEFAULT_SETTINGS,
      setupCompleted: false,
    };
  }
}

export function savePersistedState(state: PersistedState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
