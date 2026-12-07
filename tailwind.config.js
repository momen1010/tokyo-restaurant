/** TOKYO design tokens -> Tailwind. Every value points at src/design/tokens.css. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    screens: {
      xs: '375px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
      '3xl': '1920px',
    },
    extend: {
      colors: {
        black: 'rgb(var(--tk-black-rgb) / <alpha-value>)',
        paper: {
          DEFAULT: 'rgb(var(--tk-paper-rgb) / <alpha-value>)',
          dim: 'var(--tk-paper-dim)',
          mute: 'var(--tk-paper-mute)',
          faint: 'var(--tk-paper-faint)',
        },
        blood: {
          DEFAULT: 'rgb(var(--tk-red-600-rgb) / <alpha-value>)',
          deep: 'rgb(var(--tk-red-700-rgb) / <alpha-value>)',
          darker: 'rgb(var(--tk-red-900-rgb) / <alpha-value>)',
          bright: 'rgb(var(--tk-red-500-rgb) / <alpha-value>)',
        },
        coal: {
          DEFAULT: 'rgb(var(--tk-coal-rgb) / <alpha-value>)',
          soft: 'rgb(var(--tk-coal-soft-rgb) / <alpha-value>)',
          line: 'rgb(var(--tk-coal-line-rgb) / <alpha-value>)',
          hair: 'rgb(var(--tk-line-soft-rgb) / <alpha-value>)',
        },
        inset: 'var(--tk-inset)',
        scrim: 'var(--tk-scrim)',
        photo: 'var(--tk-photo-bg)',
      },
      fontFamily: {
        display: ['var(--tk-font-display)'],
        body: ['var(--tk-font-body)'],
      },
      fontSize: {
        d1: ['var(--tk-text-d1)', { lineHeight: 'var(--tk-leading-tight)', letterSpacing: '-0.01em' }],
        d2: ['var(--tk-text-d2)', { lineHeight: 'var(--tk-leading-tight)', letterSpacing: '-0.01em' }],
        h1: ['var(--tk-text-h1)', { lineHeight: 'var(--tk-leading-snug)' }],
        h2: ['var(--tk-text-h2)', { lineHeight: 'var(--tk-leading-snug)' }],
        h3: ['var(--tk-text-h3)', { lineHeight: 'var(--tk-leading-snug)' }],
        b1: ['var(--tk-text-b1)', { lineHeight: 'var(--tk-leading-body)' }],
        b2: ['var(--tk-text-b2)', { lineHeight: 'var(--tk-leading-snug)' }],
        cap: ['var(--tk-text-cap)', { lineHeight: '1.3' }],
      },
      borderRadius: {
        sm: 'var(--tk-radius-sm)',
        md: 'var(--tk-radius-md)',
        lg: 'var(--tk-radius-lg)',
        xl: 'var(--tk-radius-xl)',
        pill: 'var(--tk-radius-pill)',
      },
      spacing: {
        section: 'var(--tk-space-section)',
        header: 'var(--tk-header-h)',
      },
      maxWidth: {
        shell: 'var(--tk-shell)',
      },
      boxShadow: {
        1: 'var(--tk-shadow-1)',
        2: 'var(--tk-shadow-2)',
        3: 'var(--tk-shadow-3)',
        glow: 'var(--tk-shadow-glow)',
        'red-glow': 'var(--tk-shadow-red)',
      },
      transitionDuration: {
        1: 'var(--tk-dur-1)',
        2: 'var(--tk-dur-2)',
        3: 'var(--tk-dur-3)',
      },
      transitionTimingFunction: {
        std: 'var(--tk-ease-std)',
        out: 'var(--tk-ease-out)',
      },
      keyframes: {
        rise: {
          from: { opacity: 0, transform: 'translateY(18px)' },
          to: { opacity: 1, transform: 'none' },
        },
        fade: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        pop: {
          from: { opacity: 0, transform: 'scale(.96) translateY(8px)' },
          to: { opacity: 1, transform: 'none' },
        },
        slash: {
          from: { transform: 'scaleY(0)' },
          to: { transform: 'scaleY(1)' },
        },
        pulseRed: {
          '0%,100%': { boxShadow: '0 0 20px rgba(225,29,46,.2)' },
          '50%': { boxShadow: '0 0 40px rgba(225,29,46,.55)' },
        },
      },
      animation: {
        rise: 'rise .6s cubic-bezier(.2,.7,.2,1) both',
        fade: 'fade .4s ease both',
        pop: 'pop .22s ease-out both',
        slash: 'slash .7s cubic-bezier(.7,0,.2,1) both',
        'pulse-red': 'pulseRed 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
