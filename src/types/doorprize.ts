export interface Participant {
  id: string;
  name: string;
  ticketNo?: string;
  group?: string;
}

export interface WinnerRecord {
  id: string;
  participant: Participant;
  round: number;
  prizeName?: string;
  drawnAt: string;
  isSpecialSlot?: boolean;
}

export interface ColumnMapping {
  nameColumn: string;
  ticketNoColumn?: string;
  groupColumn?: string;
}

export interface ParsedSpreadsheet {
  headers: string[];
  rows: Record<string, string>[];
  suggestedMapping: ColumnMapping;
  hasExplicitHeader: boolean;
}

export type AppTheme =
  | 'christmas-gold'
  | 'christmas-red'
  | 'christmas-brown'
  | 'christmas-black'
  | 'playdrawr-classic'
  | 'custom';

export type LogoPreset = 'star' | 'tree' | 'gift' | 'bell' | 'snowflake' | 'custom';

export type BackgroundFit = 'cover' | 'contain';

export interface AppSettings {
  eventTitle: string;
  eventSubtitle: string;
  theme: AppTheme;
  customThemeColor: string;
  logoPreset: LogoPreset;
  customLogoDataUrl: string | null;
  backgroundImageDataUrl: string | null;
  backgroundOpacity: number;
  backgroundBlur: number;
  backgroundOverlayOpacity: number;
  backgroundSize: BackgroundFit;
  soundEnabled: boolean;
  snowEnabled: boolean;
  autoRemoveWinner: boolean;
  totalPrizeLimit: number | null;
  specialQuota: number;
}

export interface ExportedConfig {
  version: 1;
  exportedAt: string;
  settings: AppSettings;
}
