import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-base':     'var(--color-bg-base)',
        'bg-surface':  'var(--color-bg-surface)',
        'bg-elevated': 'var(--color-bg-elevated)',
        'bg-subtle':   'var(--color-bg-subtle)',
        border:          'var(--color-border)',
        'border-strong': 'var(--color-border-strong)',
        'text-primary':   'var(--color-text-primary)',
        'text-secondary': 'var(--color-text-secondary)',
        'text-muted':     'var(--color-text-muted)',
        'text-inverse':   'var(--color-text-inverse)',
        accent:        'var(--color-accent)',
        'accent-dim':  'var(--color-accent-dim)',
        'accent-hover':'var(--color-accent-hover)',
        success: 'var(--color-success)',
        warning: 'var(--color-warning)',
        danger:  'var(--color-danger)',
        info:    'var(--color-info)',
        'rag-green': 'var(--color-rag-green)',
        'rag-amber': 'var(--color-rag-amber)',
        'rag-red':   'var(--color-rag-red)',
        'status-draft':     'var(--color-status-draft)',
        'status-submitted': 'var(--color-status-submitted)',
        'status-reviewed':  'var(--color-status-reviewed)',
        'status-returned':  'var(--color-status-returned)',
        sidebar:         'var(--sidebar-bg)',
        'sidebar-border':'var(--sidebar-border)',
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        sans: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      spacing: {
        sidebar: '240px',
      },
      width: {
        sidebar: '240px',
      },
      maxWidth: {
        content: '1200px',
      },
      borderRadius: {
        DEFAULT: '6px',
        md: '8px',
        full: '9999px',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0'  },
        },
        'fade-in': {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)'   },
        },
        'modal-in': {
          '0%':   { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)'    },
        },
      },
      animation: {
        shimmer:   'shimmer 1.4s ease infinite',
        'fade-in': 'fade-in 200ms ease-out both',
        'modal-in':'modal-in 180ms ease-out both',
      },
      transitionProperty: {
        sidebar: 'transform',
      },
    },
  },
  plugins: [],
}

export default config
