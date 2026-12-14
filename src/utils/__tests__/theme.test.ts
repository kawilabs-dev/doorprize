import { describe, expect, it } from 'vitest';
import { isLightHexColor, resolveTheme } from '../theme';

describe('theme resolver', () => {
  it('resolves built-in Christmas dark themes and light classic theme', () => {
    expect(resolveTheme({ theme: 'christmas-gold', customThemeColor: '#12593e' }).isLight).toBe(
      false,
    );
    expect(resolveTheme({ theme: 'christmas-red', customThemeColor: '#12593e' }).isLight).toBe(
      false,
    );
    expect(resolveTheme({ theme: 'christmas-brown', customThemeColor: '#12593e' }).isLight).toBe(
      false,
    );
    expect(resolveTheme({ theme: 'christmas-black', customThemeColor: '#12593e' }).isLight).toBe(
      false,
    );

    const classic = resolveTheme({ theme: 'playdrawr-classic', customThemeColor: '#12593e' });
    expect(classic.isLight).toBe(true);
    expect(classic.isClassic).toBe(true);
  });

  it('builds gradient and detects contrast luminance for custom hex colors', () => {
    expect(isLightHexColor('#1b1464')).toBe(false);
    expect(isLightHexColor('#f8f7f2')).toBe(true);

    const customDark = resolveTheme({ theme: 'custom', customThemeColor: '#1e1b4b' });
    expect(customDark.background).toContain('#1e1b4b');
    expect(customDark.isLight).toBe(false);

    const customLight = resolveTheme({ theme: 'custom', customThemeColor: '#fef3c7' });
    expect(customLight.isLight).toBe(true);
  });
});
