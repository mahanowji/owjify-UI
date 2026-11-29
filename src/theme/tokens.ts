/**
 * OWJIFY design tokens — the ONE place where colors are defined.
 *
 *  - MUI palette (theme.ts) is built from these values.
 *  - CSS variables (`var(--accent)`, `var(--bg-surface)` …) are generated from these
 *    values and injected by <ThemeCssVars /> (see cssVars.tsx).
 *
 * Never hard-code a hex color inside a component. Use a CSS variable
 * (e.g. `var(--accent)`) or a MUI palette key (e.g. `primary.main`).
 * Soft tints are made with: color-mix(in srgb, var(--accent) 12%, transparent)
 * (use the `tint()` helper below).
 */

export type ThemeMode = 'dark' | 'light'

export interface Tokens {
  // surfaces
  bgApp: string
  bgPanel: string
  bgSurface: string
  bgInput: string
  bgSidebar: string
  // borders
  borderApp: string
  borderControl: string
  borderControlHover: string
  // text
  textPrimary: string
  textSecondary: string
  textMuted: string
  // brand
  accent: string // fills (buttons, switches, avatars)
  accentHover: string
  accentText: string // accent used as TEXT / icon colour (readable on the surface)
  accentContrast: string // text on top of an accent fill
  // semantic status colours (all readable as text on bgSurface)
  info: string
  success: string
  warning: string
  orange: string
  danger: string
  dangerHover: string
  dangerContrast: string // text on a danger fill
  violet: string
  neutral: string
  // misc
  heroGradient: string // admin banner
  heroText: string
  brandPanelBg: string
  verifyCardBg: string
  cardShadow: string
  gridLine: string
  hoverOverlay: string
  scrim: string
}

export const tokens: Record<ThemeMode, Tokens> = {
  dark: {
    bgApp: '#080D25',
    bgPanel: '#0B1230',
    bgSurface: '#101936',
    bgInput: '#0B1230',
    bgSidebar: '#0B1230',
    borderApp: '#202B50',
    borderControl: '#303B63',
    borderControlHover: '#59658F',
    textPrimary: '#F5F6FF',
    textSecondary: '#A6B0D0',
    textMuted: '#7783A8',
    accent: '#8B5CF6',
    accentHover: '#7C3AED', // darker on hover so white text stays readable (5.7:1)
    accentText: '#A78BFA',
    accentContrast: '#FFFFFF',
    info: '#38BDF8',
    success: '#4ADE80',
    warning: '#FACC15',
    orange: '#FB923C',
    danger: '#FB7185',
    dangerHover: '#F43F5E',
    dangerContrast: '#2A0A12',
    violet: '#C084FC',
    neutral: '#94A3B8',
    heroGradient: 'linear-gradient(105deg, #1D123E, #3B1C78)',
    heroText: '#FFFFFF',
    brandPanelBg:
      'radial-gradient(ellipse at 5% 80%, rgba(139,92,246,.15), transparent 44%), linear-gradient(145deg, #101936 0%, #0B1230 55%, #080D25 100%)',
    verifyCardBg: 'linear-gradient(145deg, rgba(16,25,54,.96), rgba(11,18,48,.98))',
    cardShadow: '0 28px 90px rgba(0,0,0,.34)',
    gridLine: 'rgba(255,255,255,.035)',
    hoverOverlay: 'rgba(255,255,255,.04)',
    scrim: 'rgba(3,6,20,.62)',
  },
  light: {
    bgApp: '#F4F5FD',
    bgPanel: '#ECEEFA',
    bgSurface: '#FFFFFF',
    bgInput: '#FFFFFF',
    bgSidebar: '#FFFFFF',
    borderApp: '#DCE1F5',
    borderControl: '#CBD2EC',
    borderControlHover: '#8B96BD',
    textPrimary: '#111936',
    textSecondary: '#4D5876',
    textMuted: '#646A86',
    accent: '#6D28D9',
    accentHover: '#5B21B6',
    accentText: '#6D28D9',
    accentContrast: '#FFFFFF',
    info: '#0369A1',
    success: '#166534',
    warning: '#854D0E',
    orange: '#B33A0A',
    danger: '#BE123C',
    dangerHover: '#9F1239',
    dangerContrast: '#FFFFFF',
    violet: '#9333EA',
    neutral: '#475569',
    heroGradient: 'linear-gradient(105deg, #6D28D9, #7C3AED)',
    heroText: '#FFFFFF',
    brandPanelBg:
      'radial-gradient(ellipse at 5% 80%, rgba(109,40,217,.14), transparent 44%), linear-gradient(145deg, #F4F5FD 0%, #E9EBFA 55%, #DCE1F5 100%)',
    verifyCardBg: 'linear-gradient(145deg, rgba(255,255,255,.98), rgba(244,245,253,.98))',
    cardShadow: '0 20px 60px rgba(35,25,75,.10)',
    gridLine: 'rgba(35,25,75,.045)',
    hoverOverlay: 'rgba(35,25,75,.04)',
    scrim: 'rgba(17,25,54,.38)',
  },
}

/** CSS variable names (kebab-case) for every token key. */
const VAR_NAMES: Record<keyof Tokens, string> = {
  bgApp: '--bg-app',
  bgPanel: '--bg-panel',
  bgSurface: '--bg-surface',
  bgInput: '--bg-input',
  bgSidebar: '--bg-sidebar',
  borderApp: '--border-app',
  borderControl: '--border-control',
  borderControlHover: '--border-control-hover',
  textPrimary: '--text-primary',
  textSecondary: '--text-secondary',
  textMuted: '--text-muted',
  accent: '--accent',
  accentHover: '--accent-hover',
  accentText: '--accent-text',
  accentContrast: '--accent-contrast',
  info: '--info',
  success: '--success',
  warning: '--warning',
  orange: '--orange',
  danger: '--danger',
  dangerHover: '--danger-hover',
  dangerContrast: '--danger-contrast',
  violet: '--violet',
  neutral: '--neutral',
  heroGradient: '--hero-gradient',
  heroText: '--hero-text',
  brandPanelBg: '--brand-panel-bg',
  verifyCardBg: '--verify-card-bg',
  cardShadow: '--card-shadow',
  gridLine: '--grid-line-color',
  hoverOverlay: '--hover-overlay',
  scrim: '--scrim',
}

export function toCssVars(t: Tokens): string {
  return (Object.keys(VAR_NAMES) as (keyof Tokens)[])
    .map(key => `${VAR_NAMES[key]}: ${t[key]};`)
    .join('\n  ')
}

/** Soft transparent tint of a token colour, e.g. tint('--accent', 12). Works in both themes. */
export const tint = (cssVar: string, percent: number) =>
  `color-mix(in srgb, var(${cssVar}) ${percent}%, transparent)`
