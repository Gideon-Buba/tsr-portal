import type { Styles } from '../../lib/joyride'

export const tourStyles: Partial<Styles> = {
  options: {
    primaryColor: '#C41230',
    backgroundColor: '#FFFFFF',
    textColor: '#111827',
    arrowColor: '#FFFFFF',
    overlayColor: 'rgba(0,0,0,0.45)',
    zIndex: 9999,
    width: 320,
  },
  tooltip: {
    borderRadius: 8,
    padding: '20px 24px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.14)',
  },
  tooltipTitle: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 700,
    fontSize: 15,
    marginBottom: 6,
    color: '#111827',
  },
  tooltipContent: {
    fontSize: 13,
    lineHeight: 1.6,
    color: '#4B5563',
    padding: '4px 0 0',
  },
  buttonNext: {
    backgroundColor: '#C41230',
    borderRadius: 6,
    fontSize: 13,
    fontWeight: 600,
    padding: '7px 16px',
  },
  buttonBack: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: 500,
    marginRight: 8,
  },
  buttonSkip: {
    color: '#9CA3AF',
    fontSize: 12,
  },
  beacon: {
    display: 'none',
  },
}
