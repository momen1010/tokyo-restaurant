import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'tokyo.theme'

/**
 * Theme — dark is the brand default, light is the visitor's choice.
 * The choice is written to <html data-theme> before paint by the inline
 * script in index.html, so there is no flash of the wrong theme.
 */
const ThemeContext = createContext(null)

const current = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(current)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'light' ? '#F6F3F1' : '#0A0A0A')
    try { localStorage.setItem(KEY, theme) } catch { /* private mode */ }
  }, [theme])

  // follow the OS only while the visitor has never picked a side
  useEffect(() => {
    let stored = null
    try { stored = localStorage.getItem(KEY) } catch { /* ignore */ }
    if (stored) return undefined
    const mql = window.matchMedia('(prefers-color-scheme: light)')
    const onChange = () => setTheme(mql.matches ? 'light' : 'dark')
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  const toggle = useCallback(() => setTheme((t) => (t === 'light' ? 'dark' : 'light')), [])
  const value = useMemo(() => ({ theme, setTheme, toggle }), [theme, toggle])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext) ?? { theme: 'dark', setTheme: () => {}, toggle: () => {} }
