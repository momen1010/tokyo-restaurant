/**
 * JS mirror of src/design/tokens.css.
 * Use it only where a value must exist in JavaScript (Leaflet layers,
 * canvas, charts). Anything visual in the DOM uses the CSS variables
 * through Tailwind.
 */
export const color = {
  black: '#0a0a0a',
  coal: '#141414',
  coalSoft: '#1f1f1f',
  coalLine: '#2e2e2e',
  red: { 900: '#5a0a12', 700: '#8b0f1f', 600: '#e11d2e', 500: '#ff2d4a' },
  paper: '#f5f5f5',
  paperDim: 'rgba(245,245,245,.74)',
  paperMute: 'rgba(245,245,245,.54)',
}

export const font = {
  display: '"Reem Kufi", Tajawal, sans-serif',
  body: '"IBM Plex Sans Arabic", Tajawal, system-ui, sans-serif',
}

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 }

export const duration = { fast: 0.12, base: 0.22, slow: 0.42 }

export const ease = { std: [0.2, 0.7, 0.2, 1], out: [0.16, 1, 0.3, 1] }

export const shadow = {
  1: '0 1px 2px rgba(0,0,0,.5)',
  2: '0 10px 30px -18px rgba(0,0,0,.9)',
  3: '0 30px 70px -30px rgba(0,0,0,.95)',
  glow: '0 0 0 1px #e11d2e, 0 14px 40px -14px rgba(225,29,46,.6)',
}

export const layout = { shell: '72rem', header: '4rem' }
