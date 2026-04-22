import { Map } from 'lucide-react'

interface TourButtonProps {
  onClick: () => void
}

export default function TourButton({ onClick }: TourButtonProps) {
  return (
    <button
      onClick={onClick}
      aria-label="Take a tour"
      className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium text-text-muted border border-border hover:text-text-secondary hover:border-border-strong transition-colors"
    >
      <Map size={13} strokeWidth={1.5} />
      Tour
    </button>
  )
}
