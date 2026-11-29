import { GlobalStyles } from '@mui/material'
import { toCssVars, tokens } from './tokens'

/**
 * Emits every design token as a CSS variable.
 *  :root                      → dark palette (default)
 *  :root[data-theme="light"]  → light palette
 * ThemeContext only flips the `data-theme` attribute; nothing else is needed.
 */
const css = `
:root {
  ${toCssVars(tokens.dark)}
}
:root[data-theme="light"] {
  ${toCssVars(tokens.light)}
}
`

export function ThemeCssVars() {
  return <GlobalStyles styles={css} />
}
